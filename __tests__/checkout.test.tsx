import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {render, screen} from '@testing-library/react-native';
import {Provider} from 'react-redux';
import {useConfig} from '../src/hooks/useConfig';
import {setCart} from '../src/redux/slices/cartSlice';
import {store} from '../src/redux/store';
import CheckoutPage from '../src/screens/CheckoutPage';
import {api} from '../src/services/api';

jest.mock('../src/hooks/useConfig', () => ({useConfig: jest.fn()}));

beforeAll(() => {
  api.defaults.adapter = async () => {
    throw new Error('offline');
  };
  store.dispatch(
    setCart([
      {
        product: {
          _id: 'd1',
          name: 'Dal',
          kitchen: 'k1',
          category: 'Soups',
          tags: [],
          imagePath: 'https://images.test/d.jpg',
          availableOptions: [{name: 'full', price: 180}],
        },
        quantity: 1,
        option: 0,
      },
    ]),
  );
});

const open = (onlinePayment?: boolean) => {
  (useConfig as jest.Mock).mockReturnValue({support: {}, onlinePayment});
  return render(
    <Provider store={store}>
      <NavigationContainer>
        <CheckoutPage />
      </NavigationContainer>
    </Provider>,
  );
};

test('paying online is only offered when the server can do it', async () => {
  await open(false);
  await screen.findByText('Cash on delivery');
  expect(screen.queryByText('Pay now')).toBeNull();
});

test('paying online is offered when the server is set up for it', async () => {
  await open(true);
  await screen.findByText('Pay now');
});
