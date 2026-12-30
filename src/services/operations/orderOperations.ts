import {CartItem, Order, PaymentMethod, Quote} from '../../utils/types';
import {api, apiThunk} from '../api';

export const orderItems = (dishes: CartItem[]) =>
  dishes.map(({product, quantity, option}) => ({
    dishId: product._id,
    quantity,
    option,
  }));

export const fetchQuote = (dishes: CartItem[], paymentMethod: PaymentMethod) =>
  api.post<Quote>('/customer/quote', {
    dishes: orderItems(dishes),
    paymentMethod,
  });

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
  | {rating: number; review?: string};

export const updateOrder = apiThunk<
  {message: string; updatedOrder: Order},
  {id: string; data: OrderChange}
>('orders/updateOrder', ({id, data}) =>
  api.patch(`/common/updateOrder/${id}`, data),
);

export const placeOrder = apiThunk<{message: string; order: Order}, FormData>(
  'orders/placeOrder',
  data =>
    api.post('/customer/placeOrder', data, {
      headers: {'Content-Type': 'multipart/form-data'},
    }),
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
