import {
  CartItem,
  Coupon,
  Order,
  PaymentDetails,
  PaymentMethod,
  Quote,
} from '../../utils/types';
import {api, apiThunk} from '../api';

export const orderItems = (dishes: CartItem[]) =>
  dishes.map(({product, quantity, option, extras}) => ({
    dishId: product._id,
    quantity,
    option,
    extras,
  }));

export type QuoteChoices = {
  couponCode?: string;
  scheduledFor?: string;
  tip?: number;
};

export const fetchQuote = (
  dishes: CartItem[],
  paymentMethod: PaymentMethod,
  shippingAddress?: number,
  choices?: QuoteChoices,
) =>
  api.post<Quote>('/customer/quote', {
    dishes: orderItems(dishes),
    paymentMethod,
    shippingAddress,
    ...choices,
  });

/** The coupons this customer can still use. */
export const fetchCoupons = () => api.get<Coupon[]>('/customer/coupons');

export const fetchOrders = apiThunk<{orders: Order[]}>(
  'orders/getAllOrders',
  () => api.get('/common/getAllOrders'),
);

export const fetchOrder = apiThunk<{order: Order}, string>(
  'orders/getOrder',
  id => api.get(`/common/orders/${id}`),
);

type OrderChange =
  | {status: 'cancelled'; reason?: string}
  | {
      rating: number;
      review?: string;
      deliveryRating?: number;
    };

export const updateOrder = apiThunk<
  {message: string; updatedOrder: Order},
  {id: string; data: OrderChange}
>('orders/updateOrder', ({id, data}) =>
  api.patch(`/common/updateOrder/${id}`, data),
);

type PayableOrder = {order: Order; payment?: PaymentDetails};

export const placeOrder = apiThunk<PayableOrder & {message?: string}, FormData>(
  'orders/placeOrder',
  data =>
    api.post('/customer/placeOrder', data, {
      headers: {'Content-Type': 'multipart/form-data'},
    }),
);

/** Asks the server if an online order was paid. */
export const checkPayment = apiThunk<PayableOrder, string>(
  'orders/checkPayment',
  id => api.post(`/customer/orders/${id}/payment`),
);

export const sendMessage = apiThunk<
  {chats: string[]},
  {orderId: string; message: string}
>('orders/sendMessage', async ({orderId, message}) => {
  const {data} = await api.post(`/common/orders/${orderId}/messages`, {
    message,
  });
  return {data: {chats: data.chats}};
});
