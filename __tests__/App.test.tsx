import {Alert} from 'react-native';
import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import App from '../App';
import {logout, setOnBoardingStatus} from '../src/redux/slices/customerSlice';
import {emptyCart} from '../src/redux/slices/cartSlice';
import {store} from '../src/redux/store';
import {api} from '../src/services/api';

const dish = (id: string, name: string, kitchen: string, extra = {}) => ({
  _id: id,
  name,
  kitchen,
  category: 'Soups',
  tags: ['featured'],
  discount: 10,
  imagePath: 'https://images.test/d.jpg',
  availableOptions: [
    {name: 'half', price: 100},
    {name: 'full', price: 180},
  ],
  ...extra,
});

const kitchens = [
  {
    _id: 'k1',
    kitchenname: 'Home Kitchen',
    status: 'open',
    menuItems: [
      dish('d1', 'Dal', 'k1'),
      dish('d2', 'Chicken Curry', 'k1', {isVeg: false, tags: []}),
    ],
  },
  {
    _id: 'k2',
    kitchenname: 'Night Kitchen',
    status: 'open',
    menuItems: [dish('d3', 'Pizza', 'k2', {tags: []})],
  },
];

const customer = {
  _id: 'c1',
  name: 'Asha',
  phone: '9000000000',
  address: [
    {_id: 'a1', address: '1 Test Road', location: {coordinates: [77, 28]}},
  ],
};

const order = {
  _id: 'o1',
  orderNumber: 7,
  status: 'pending',
  orderDate: new Date().toISOString(),
  totalPrice: 374,
  paymentMethod: 'cod',
  dishes: [{dishId: null, option: 1, quantity: 2, name: 'Dal', price: 162}],
  kitchen: {_id: 'k1', kitchenname: 'Home Kitchen'},
  deliveryAddress: customer.address[0],
  chats: [],
  rating: 0,
};

const requests: {url: string; data: any; token?: unknown}[] = [];

beforeAll(() => {
  api.defaults.adapter = async config => {
    const url = config.url ?? '';
    requests.push({
      url,
      data: config.data,
      token: config.headers.Authorization,
    });
    const replies: [string, unknown][] = [
      [
        '/auth/loginCustomer',
        {message: 'Logged in', token: 't1', refreshToken: 'r1', customer},
      ],
      ['/customer/allKitchens', kitchens],
      ['/customer/quote', {itemsPrice: 324, deliveryFee: 50, totalPrice: 374}],
      ['/customer/placeOrder', {message: 'Order placed successfully', order}],
      ['/common/getAllOrders', {orders: [order]}],
      [
        '/common/updateOrder/o1',
        {
          message: 'Order cancelled',
          updatedOrder: {...order, status: 'cancelled'},
        },
      ],
    ];
    const reply = replies.find(([path]) => path === url);
    if (!reply) {
      throw new Error(`Unexpected request to ${url}`);
    }
    return {
      data: reply[1],
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  };
});

beforeEach(() => {
  requests.length = 0;
  store.dispatch(logout());
  store.dispatch(emptyCart());
  store.dispatch(setOnBoardingStatus(true));
});

const logIn = async () => {
  await render(<App />);
  await fireEvent.changeText(
    await screen.findByPlaceholderText('Phone'),
    customer.phone,
  );
  await fireEvent.changeText(
    screen.getByPlaceholderText('Password'),
    'secret-pass',
  );
  await fireEvent.press(screen.getAllByText('Login')[1]);
  await screen.findByText('Home Kitchen is open');
};

test('shows what is wrong with the login form', async () => {
  await render(<App />);
  await fireEvent.press((await screen.findAllByText('Login'))[1]);
  await screen.findByText('Phone number is required');
  screen.getByText('Password is required');
  expect(requests).toHaveLength(0);
});

test('a customer can log in, order food and cancel the order', async () => {
  await logIn();

  await fireEvent.press(screen.getAllByText('Dal')[0]);
  await fireEvent.press(await screen.findByText('full  ₹162'));
  await fireEvent.press(screen.getByLabelText('One more'));
  screen.getByText('₹324');
  await fireEvent.press(screen.getByText('Add to cart'));

  await fireEvent.press(screen.getByLabelText('Cart, 2 items'));
  await screen.findByText('₹374');
  await fireEvent.press(screen.getByText('Checkout'));

  await fireEvent.press(await screen.findByText('Place order  ₹374'));
  await screen.findByText('Waiting for the kitchen');

  const placed = requests.find(it => it.url === '/customer/placeOrder')!;
  expect(placed.token).toBe('Bearer t1');
  expect(JSON.parse(placed.data.get('orderData'))).toMatchObject({
    dishes: [{dishId: 'd1', quantity: 2, option: 1}],
    paymentMethod: 'cod',
    shippingAddress: 0,
    totalPrice: 374,
  });
  expect(store.getState().cartReducer.dishes).toEqual([]);

  await fireEvent.press(screen.getByText('Cancel'));
  await fireEvent.press(await screen.findByText('Cancel order'));
  await screen.findByText('Cancelled');
  screen.getByText('Order again');
});

test('search ignores case and the veg filter hides meat dishes', async () => {
  await logIn();
  await fireEvent.changeText(
    screen.getByPlaceholderText('What do you want to eat?'),
    'cHick',
  );
  screen.getByText('Chicken Curry');
  expect(screen.queryByText('Dal')).toBeNull();
  await fireEvent.press(screen.getByText('Veg only'));
  screen.getByText('No dishes found');
});

test('asks before replacing a cart from another kitchen', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await logIn();
  await fireEvent.press(screen.getAllByText('Dal')[0]);
  await fireEvent.press(await screen.findByText('Add to cart'));

  await fireEvent.press(screen.getByText('Night Kitchen'));
  await fireEvent.press(screen.getByText('Pizza'));
  await fireEvent.press(await screen.findByText('Add to cart'));
  expect(alert).toHaveBeenCalled();
  const names = () =>
    store.getState().cartReducer.dishes.map(it => it.product.name);
  expect(names()).toEqual(['Dal']);

  const buttons = alert.mock.calls[0][2]!;
  await waitFor(() => buttons[1].onPress!());
  expect(names()).toEqual(['Pizza']);
  alert.mockRestore();
});

test('logging out returns to the login screen and clears private data', async () => {
  await logIn();
  act(() => {
    store.dispatch(logout());
  });
  await screen.findByText('Forgot your password?');
  const {userReducer, orders, cartReducer} = store.getState();
  expect(userReducer.token).toBeUndefined();
  expect(userReducer.userData).toBeNull();
  expect(orders.allOrders).toEqual([]);
  expect(cartReducer.dishes).toEqual([]);
});
