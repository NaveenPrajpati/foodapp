import {Alert, Share} from 'react-native';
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
import {navigationRef} from '../src/navigationRef';
import {
  logout,
  setGuestPlace,
  setOnBoardingStatus,
} from '../src/redux/slices/customerSlice';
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
    estimateMinutes: 45,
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
  expectedAt: new Date(2024, 0, 1).toISOString(), // long ago
};

const ticket = {
  _id: 't1',
  status: 'answered',
  order: {_id: 'o1', orderNumber: 7},
  messages: [
    {text: 'Where is it?', fromSupport: false},
    {text: 'Almost there', fromSupport: true},
  ],
  updatedAt: new Date().toISOString(),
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
  const {couponCode, tip} = JSON.parse(body ?? '{}');
  const quote = {
    itemsPrice: 324,
    deliveryFee: 50,
    estimateMinutes: 55,
    tip,
    totalPrice: 374 + (tip ?? 0),
  };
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
        '/customer/config',
        {
          support: {phone: '1800123456'},
          referral: {reward: 50, minOrder: 200},
          onlinePayment: true,
        },
      ],
      [
        '/customer/referral',
        {code: 'ASHA22', friends: 3, rewards: 1, reward: 50, minOrder: 200},
      ],
      [
        '/customer/tickets',
        config.method === 'post' ? {message: 'Sent', ticket} : [ticket],
      ],
      ['/customer/tickets/t1/messages', {ticket}],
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
  await fireEvent.press(await screen.findByText('Log in'));
  await fillIn();
};

const fillIn = async () => {
  await fireEvent.changeText(
    await screen.findByPlaceholderText('Phone'),
    customer.phone,
  );
  await fireEvent.changeText(
    screen.getByPlaceholderText('Password'),
    'secret-pass',
  );
  await fireEvent.press(screen.getAllByText('Login')[1]);
  await waitFor(() => expect(screen.queryByText('Login')).toBeNull());
};

test('shows what is wrong with the login form', async () => {
  await render(<App />);
  await fireEvent.press(await screen.findByText('Log in'));
  await fireEvent.press((await screen.findAllByText('Login'))[1]);
  await screen.findByText('Phone number is required');
  screen.getByText('Password is required');
  expect(requests.some(it => it.url.includes('login'))).toBe(false);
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
  screen.getByText('6.3 km away · ₹70 delivery · about 45 min');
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

test('a guest fills a cart and logs in to order it', async () => {
  await render(<App />);
  await screen.findByText('Choose your location to see kitchens near you');
  await fireEvent.press((await screen.findAllByText('Dal'))[0]);
  await fireEvent.press(await screen.findByText('Add to cart'));
  await fireEvent.press(screen.getByLabelText('Cart, 1 items'));
  await screen.findByText('Food ₹90, plus delivery');
  // Nothing that needs an account was asked for.
  expect(
    requests
      .map(it => it.url)
      .filter(
        url => !['/customer/allKitchens', '/customer/config'].includes(url),
      ),
  ).toEqual([]);
  await fireEvent.press(screen.getByText('Log in to order'));
  await fillIn();
  await screen.findByText('₹374'); // the same cart, with the real price
  await fireEvent.press(screen.getByText('Checkout'));
  await screen.findByText('With you in about 55 min');
});

test('a guest sees kitchens near the chosen place', async () => {
  await render(<App />);
  await act(async () => {
    store.dispatch(
      setGuestPlace({
        latitude: 19,
        longitude: 72,
        display_name: 'Marine Drive',
      }),
    );
  });
  await screen.findByText('Deliver to Marine Drive');
  const last = requests
    .filter(it => it.url === '/customer/allKitchens')
    .at(-1)!;
  expect(last.params).toEqual({lat: 19, lon: 72});
});

test('a tip is added to the price, but not when collecting the food', async () => {
  await logIn();
  await fireEvent.press(screen.getAllByText('Dal')[0]);
  await fireEvent.press(await screen.findByText('Add to cart'));
  await fireEvent.press(screen.getByLabelText('Cart, 1 items'));
  await screen.findByText('₹374');
  await fireEvent.press(screen.getByText('Checkout'));
  await fireEvent.press(await screen.findByText('₹30'));
  await screen.findByText('Place order  ₹404');
  await fireEvent.press(screen.getByText('Cash on pickup'));
  await screen.findByText('Place order  ₹374');
  expect(screen.queryByText('₹30')).toBeNull();
  await fireEvent.press(screen.getByText('Cash on delivery'));
  await fireEvent.press(await screen.findByText('Place order  ₹404'));
  await screen.findByText('Waiting for the kitchen');
  const placed = requests.find(it => it.url === '/customer/placeOrder')!;
  expect(JSON.parse(placed.data.get('orderData')).tip).toBe(30);
});

test('help about an order is asked and answered', async () => {
  await logIn();
  await fireEvent.press(screen.getByLabelText('My orders'));
  await screen.findByText('This is taking longer than expected');
  await fireEvent.press(screen.getAllByText('Help').at(-1)!);
  await screen.findByText('About order #7 from Home Kitchen');
  await screen.findByText('Call us on 1800123456');
  await fireEvent.press(screen.getByText('Can I cancel my order?'));
  screen.getByText(/until the kitchen starts/);
  await fireEvent.changeText(
    screen.getByPlaceholderText('What can we help you with?'),
    ' Where is it? ',
  );
  await fireEvent.press(screen.getByText('Send'));
  await screen.findByText('Almost there');
  const asked = requests.find(
    it => it.url === '/customer/tickets' && it.data !== undefined,
  )!;
  expect(JSON.parse(asked.data)).toEqual({text: 'Where is it?', orderId: 'o1'});
});

test('a customer can share an invite code', async () => {
  const share = jest
    .spyOn(Share, 'share')
    .mockResolvedValue({action: 'sharedAction', activityType: undefined});
  await logIn();
  await act(async () => navigationRef.navigate('Invite'));
  await screen.findByText('ASHA22');
  await fireEvent.press(screen.getByText('Share my code'));
  expect(share.mock.calls[0][0]).toMatchObject({
    message: expect.stringContaining('ASHA22'),
  });
  share.mockRestore();
});

test('logging out keeps the kitchens on screen and clears private data', async () => {
  await logIn();
  act(() => {
    store.dispatch(logout());
  });
  await screen.findByText('Log in');
  screen.getByText('Night Kitchen');
  const {userReducer, orders, cartReducer} = store.getState();
  expect(userReducer.token).toBeUndefined();
  expect(userReducer.userData).toBeNull();
  expect(orders.allOrders).toEqual([]);
  expect(cartReducer.dishes).toEqual([]);
});
