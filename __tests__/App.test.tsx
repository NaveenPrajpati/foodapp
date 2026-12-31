import {Alert} from 'react-native';
import RazorpayCheckout from 'react-native-razorpay';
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
    distanceKm: 6.3,
    deliveryFee: 70,
    takesLaterOrders: true,
    ratings: {average: 4.25, totalReviews: 8},
    menuItems: [
      dish('d1', 'Dal', 'k1'),
      dish('d2', 'Chicken Curry', 'k1', {
        isVeg: false,
        tags: [],
        extras: [
          {name: 'Raita', price: 30},
          {name: 'Less oil', price: 0},
        ],
      }),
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
    {_id: 'a2', address: '2 Far Road', location: {coordinates: [72, 19]}},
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

const payment = {
  key: 'rzp_test',
  orderId: 'order_1',
  amount: 37400,
  currency: 'INR',
};
const unpaid = {...order, status: 'awaiting payment', paymentMethod: 'paid'};
// What the fake server knows about the online order.
let isOnline = false;
let isPaid = false;
const onlineOrder = () =>
  isPaid
    ? {order: {...unpaid, status: 'pending', paymentStatus: 'verified'}}
    : {order: unpaid, payment};

const quoteFor = (body: string) => {
  const {couponCode} = JSON.parse(body ?? '{}');
  const quote = {itemsPrice: 324, deliveryFee: 50, totalPrice: 374};
  if (couponCode === 'TASTY') {
    return {...quote, couponCode, discount: 32, totalPrice: 342};
  }
  return couponCode
    ? {...quote, couponError: 'This coupon is not valid'}
    : quote;
};
const tomorrowAt = (hours: number, minutes = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};
// Set to have the fake server return a delivered order.
let isDelivered = false;
const currentOrder = () =>
  isDelivered
    ? {
        ...order,
        status: 'delivered',
        deliveryDetails: {deliveryMan: {_id: 'm1', name: 'Ravi'}},
      }
    : order;

const requests: {url: string; data: any; token?: unknown; params?: any}[] = [];

beforeAll(() => {
  api.defaults.adapter = async config => {
    const url = config.url ?? '';
    requests.push({
      url,
      data: config.data,
      params: config.params,
      token: config.headers.Authorization,
    });
    const replies: [string, unknown][] = [
      [
        '/auth/loginCustomer',
        {message: 'Logged in', token: 't1', refreshToken: 'r1', customer},
      ],
      ['/customer/allKitchens', kitchens],
      [
        '/customer/kitchens/k1/reviews',
        {
          reviews: [
            {
              _id: 'r1',
              name: 'Ravi',
              rating: 4,
              review: 'Tasty',
              dishes: ['Dal'],
            },
          ],
          hasMore: false,
        },
      ],
      ['/customer/quote', url === '/customer/quote' && quoteFor(config.data)],
      [
        '/customer/coupons',
        [{code: 'TASTY', type: 'percent', value: 10, maxDiscount: 50}],
      ],
      [
        '/customer/kitchens/k1/times',
        [tomorrowAt(12), tomorrowAt(12, 30), tomorrowAt(19)],
      ],
      [
        '/customer/update/c1',
        {
          message: 'Added to your favourites',
          data: {...customer, favourites: ['k2']},
        },
      ],
      [
        '/customer/placeOrder',
        isOnline
          ? onlineOrder()
          : {message: 'Order placed successfully', order},
      ],
      ['/customer/orders/o1/payment', onlineOrder()],
      [
        '/common/getAllOrders',
        {orders: [isOnline ? onlineOrder().order : currentOrder()]},
      ],
      [
        '/common/updateOrder/o1',
        {
          message: 'Order cancelled',
          updatedOrder: {
            ...order,
            status: 'cancelled',
            refund: isPaid ? {status: 'processed', amount: 374} : undefined,
          },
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
  isOnline = false;
  isPaid = false;
  isDelivered = false;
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
  await screen.findByText('Night Kitchen');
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

test('an online order can be paid later, and is refunded when cancelled', async () => {
  isOnline = true;
  const open = RazorpayCheckout.open as jest.Mock;
  open.mockRejectedValueOnce(new Error('closed'));
  await logIn();
  await fireEvent.press(screen.getAllByText('Dal')[0]);
  await fireEvent.press(await screen.findByText('Add to cart'));
  await fireEvent.press(screen.getByLabelText('Cart, 1 items'));
  await screen.findByText('₹374');
  await fireEvent.press(screen.getByText('Checkout'));
  await fireEvent.press(await screen.findByText('Pay now'));
  await fireEvent.press(await screen.findByText('Place order  ₹374'));

  await screen.findByText('Not paid yet');
  expect(open).toHaveBeenLastCalledWith(
    expect.objectContaining({
      key: 'rzp_test',
      order_id: 'order_1',
      amount: 37400,
    }),
  );
  expect(screen.queryByText('Chat')).toBeNull();
  expect(store.getState().cartReducer.dishes).toEqual([]);

  open.mockImplementationOnce(async () => {
    isPaid = true;
  });
  await fireEvent.press(screen.getByText('Pay now'));
  await screen.findByText('Waiting for the kitchen');

  await fireEvent.press(screen.getByText('Cancel'));
  await screen.findByText('Your ₹374 will be refunded.');
  await fireEvent.press(screen.getByText('Cancel order'));
  await screen.findByText(/Refund of ₹374 sent/);
});

test('a coupon lowers the price, and a wrong one is explained', async () => {
  await logIn();
  await fireEvent.press(screen.getAllByText('Dal')[0]);
  await fireEvent.press(await screen.findByText('Add to cart'));
  await fireEvent.press(screen.getByLabelText('Cart, 1 items'));
  await screen.findByText('₹374');
  await fireEvent.press(screen.getByText('Checkout'));
  await fireEvent.changeText(
    await screen.findByPlaceholderText('Coupon code'),
    'nope',
  );
  await fireEvent.press(screen.getByText('Apply'));
  await screen.findByText('This coupon is not valid');
  screen.getByText('Place order  ₹374');
  await fireEvent.press(screen.getByText('Remove coupon'));

  await fireEvent.press(await screen.findByLabelText('Use coupon TASTY'));
  await screen.findByText('−₹32');
  await fireEvent.press(screen.getByText('Place order  ₹342'));
  await screen.findByText('Waiting for the kitchen');
  const placed = requests.find(it => it.url === '/customer/placeOrder')!;
  expect(JSON.parse(placed.data.get('orderData'))).toMatchObject({
    couponCode: 'TASTY',
    totalPrice: 342,
  });
});

test('a dish with other extras is a separate line in the cart', async () => {
  await logIn();
  await fireEvent.press(screen.getByLabelText('Home Kitchen page'));
  const openCurry = async () =>
    fireEvent.press((await screen.findAllByText('Chicken Curry'))[0]);
  await openCurry();
  await fireEvent.press(await screen.findByText('Add to cart'));
  await openCurry();
  await screen.findByText('Update cart');
  await fireEvent.press(screen.getByLabelText('One more'));
  await fireEvent.press(screen.getByText('Raita  +₹30'));
  await fireEvent.press(screen.getByText('Less oil'));
  screen.getByText('₹240'); // 2 x (100 less 10% + 30)
  await fireEvent.press(screen.getByText('Add to cart'));
  expect(
    store
      .getState()
      .cartReducer.dishes.map(({quantity, extras}) => ({quantity, extras})),
  ).toEqual([
    {quantity: 1, extras: []},
    {quantity: 2, extras: ['Raita', 'Less oil']},
  ]);
});

test('an order can be placed for a later time', async () => {
  await logIn();
  await fireEvent.press(screen.getAllByText('Dal')[0]);
  await fireEvent.press(await screen.findByText('Add to cart'));
  await fireEvent.press(screen.getByLabelText('Cart, 1 items'));
  await screen.findByText('₹374');
  await fireEvent.press(screen.getByText('Checkout'));
  await fireEvent.press(await screen.findByText('Choose a time'));
  await screen.findByText('Tomorrow');
  await fireEvent.press(screen.getByText('12:30 PM'));
  await fireEvent.press(await screen.findByText('Place order  ₹374'));
  await screen.findByText('Waiting for the kitchen');
  const placed = requests.find(it => it.url === '/customer/placeOrder')!;
  expect(JSON.parse(placed.data.get('orderData'))).toMatchObject({
    scheduledFor: tomorrowAt(12, 30),
  });
  const quoted = requests.filter(it => it.url === '/customer/quote').at(-1)!;
  expect(JSON.parse(quoted.data).scheduledFor).toBe(tomorrowAt(12, 30));
});

test('favourite kitchens come first', async () => {
  await logIn();
  expect(screen.queryByText('Your favourites')).toBeNull();
  await fireEvent.press(
    screen.getByLabelText('Add Night Kitchen to favourites'),
  );
  await screen.findByText('Your favourites');
  screen.getByLabelText('Remove Night Kitchen from favourites');
  expect(
    screen.getAllByLabelText(/ page$/).map(it => it.props.accessibilityLabel),
  ).toEqual(['Night Kitchen page', 'Home Kitchen page']);
  const saved = requests.find(it => it.url === '/customer/update/c1')!;
  expect(JSON.parse(saved.data)).toEqual({addFavourite: 'k2'});
});

test('food and delivery are rated apart', async () => {
  isDelivered = true;
  await logIn();
  await fireEvent.press(screen.getByLabelText('My orders'));
  await screen.findByText('Delivery by Ravi');
  const [food, delivery] = screen.getAllByTestId('stars');
  await fireEvent(food, 'change', 4);
  await fireEvent(delivery, 'change', 2);
  await fireEvent.press(screen.getByText('Submit'));
  const rated = requests.find(it => it.url === '/common/updateOrder/o1')!;
  expect(JSON.parse(rated.data)).toEqual({
    rating: 4,
    review: '',
    deliveryRating: 2,
  });
});

test('kitchens and prices are for the chosen address', async () => {
  await logIn();
  screen.getByText('Deliver to 1 Test Road');
  const kitchensRequest = () =>
    requests.filter(it => it.url === '/customer/allKitchens').at(-1)!;
  expect(kitchensRequest().params).toEqual({lat: 28, lon: 77});
  await fireEvent.press(screen.getByLabelText('Change delivery address'));
  await fireEvent.press(await screen.findByText('2 Far Road'));
  await screen.findByText('Deliver to 2 Far Road');
  await waitFor(() =>
    expect(kitchensRequest().params).toEqual({lat: 19, lon: 72}),
  );
});

test('a kitchen page shows its menu and reviews', async () => {
  await logIn();
  screen.getByText('★ 4.3 (8)');
  screen.getByText('6.3 km away · ₹70 delivery');
  await fireEvent.press(screen.getByLabelText('Home Kitchen page'));
  await screen.findByText('Chicken Curry');
  await fireEvent.press(screen.getByText('Reviews'));
  await screen.findByText('Tasty');
  screen.getByText('★ 4/5');
});

test('search ignores case and the veg filter hides meat dishes', async () => {
  await logIn();
  await fireEvent.changeText(
    screen.getByPlaceholderText('Search dishes and kitchens'),
    'cHick',
  );
  screen.getByText('Chicken Curry');
  expect(screen.queryByText('Dal')).toBeNull();
  await fireEvent.press(screen.getByText('Veg only'));
  screen.getByText('Nothing found');
  await fireEvent.press(screen.getByText('Veg only'));
  await fireEvent.changeText(
    screen.getByPlaceholderText('Search dishes and kitchens'),
    'pizza', // from the second kitchen
  );
  screen.getByText('Pizza');
  await fireEvent.changeText(
    screen.getByPlaceholderText('Search dishes and kitchens'),
    'night',
  );
  screen.getByText('Night Kitchen');
  expect(screen.queryByText('Home Kitchen')).toBeNull();
});

test('asks before replacing a cart from another kitchen', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await logIn();
  await fireEvent.press(screen.getAllByText('Dal')[0]);
  await fireEvent.press(await screen.findByText('Add to cart'));

  await fireEvent.press(screen.getByText('Night Kitchen'));
  await fireEvent.press(await screen.findByText('Pizza'));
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
