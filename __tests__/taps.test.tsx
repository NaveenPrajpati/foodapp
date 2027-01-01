import React from 'react';
import {act, render, screen} from '@testing-library/react-native';
import notifee, {EventType} from '@notifee/react-native';
import App from '../App';
import {navigationRef} from '../src/navigationRef';
import {handlePress} from '../src/notificationTaps';
import {logout, setOnBoardingStatus} from '../src/redux/slices/customerSlice';
import {store} from '../src/redux/store';
import {api} from '../src/services/api';
import {loginUser} from '../src/services/operations/authOperations';
import {onDisplayNotification} from '../src/utils/utilityFunctions';

const agent = {_id: 'a1', name: 'Ravi'};
const order = (number: number, extra = {}) => ({
  _id: `o${number}`,
  orderNumber: number,
  status: 'delivered',
  orderDate: new Date().toISOString(),
  totalPrice: 100,
  paymentMethod: 'cod',
  dishes: [],
  kitchen: {_id: 'k1', kitchenname: `Kitchen ${number}`},
  chats: [],
  rating: 5,
  deliveryCode: `000${number}`,
  ...extra,
});
const orders = [
  order(3, {status: 'preparing'}),
  order(2, {status: 'shipped', deliveryDetails: {deliveryMan: agent}}),
  order(1, {status: 'shipped'}), // the kitchen's own driver brings it
];

beforeAll(() => {
  api.defaults.adapter = async config => {
    const replies: Record<string, unknown> = {
      '/auth/loginCustomer': {
        token: 't1',
        refreshToken: 'r1',
        customer: {_id: 'c1', name: 'Asha', phone: '9000000000', address: []},
      },
      '/common/getAllOrders': {orders},
      '/common/orders/o2': {order: orders[1]},
      '/customer/tickets': [],
      '/customer/allKitchens': [],
    };
    const data = replies[config.url ?? ''] ?? {};
    return {data, status: 200, statusText: 'OK', headers: {}, config};
  };
});

const press = (data: object) => ({
  type: EventType.PRESS,
  detail: {notification: {data: data as Record<string, string>}},
});
const names = () =>
  screen.getAllByText(/^Kitchen \d$/).map(it => it.props.children);

test('a notification that started the app is opened once there are screens', async () => {
  store.dispatch(setOnBoardingStatus(true));
  await store.dispatch(loginUser({phone: '9000000000', password: 'secret'}));
  handlePress(press({orderId: 'o2'}) as any); // before anything is shown
  await render(<App />);

  await screen.findByText('Kitchen 2');
  expect(navigationRef.getCurrentRoute()?.name).toBe('MyOrders');
  expect(names()).toEqual(['Kitchen 2', 'Kitchen 3', 'Kitchen 1']);
  // Only the order that an agent is bringing shows its code.
  screen.getByText('0002');
  expect(screen.queryByText('0001')).toBeNull();
  expect(screen.queryByText('0003')).toBeNull();

  const [onEvent] = (notifee.onForegroundEvent as jest.Mock).mock.calls[0];
  const tap = (data: object) => act(async () => onEvent(press(data)));
  await act(async () => onEvent({...press({orderId: 'o1'}), type: 0})); // swiped away
  expect(names()[0]).toBe('Kitchen 2');
  await tap({orderId: 'o1'});
  expect(names()).toEqual(['Kitchen 1', 'Kitchen 3', 'Kitchen 2']);

  await tap({event: 'receiveMessage', orderId: 'o2'});
  expect(navigationRef.getCurrentRoute()).toMatchObject({
    name: 'ChatScreen',
    params: {orderId: 'o2'},
  });
  await act(async () => navigationRef.goBack());
  expect(names()).toEqual(['Kitchen 3', 'Kitchen 2', 'Kitchen 1']); // as usual
  await tap({ticketId: 't1'});
  await screen.findByText('This question no longer exists');

  await act(async () => {
    store.dispatch(logout());
  });
  await tap({event: 'receiveMessage', orderId: 'o2'}); // from the old account
  expect(navigationRef.getCurrentRoute()?.name).not.toBe('ChatScreen');
});

test('a shown notification knows what it is about', async () => {
  await onDisplayNotification('Order #1', 'Ready', {orderId: 'o1'});
  expect(notifee.displayNotification).toHaveBeenLastCalledWith(
    expect.objectContaining({data: {orderId: 'o1'}}),
  );
});
