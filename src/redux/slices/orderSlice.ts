import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {
  fetchOrder,
  fetchOrders,
  placeOrder,
  sendMessage,
  updateOrder,
} from '../../services/operations/orderOperations';
import {Order} from '../../utils/types';
import {logout} from './customerSlice';

type OrderState = {
  allOrders: Order[];
  loading: boolean;
  placing: boolean;
};

const initialState: OrderState = {
  allOrders: [],
  loading: false,
  placing: false,
};

const saveOrder = (state: OrderState, order: Order) => {
  const index = state.allOrders.findIndex(it => it._id === order._id);
  if (index === -1) {
    state.allOrders.unshift(order);
  } else {
    state.allOrders[index] = order;
  }
};

const orderSlice = createSlice({
  name: 'orderSlice',
  initialState,
  reducers: {
    messageReceived(
      state,
      {payload}: PayloadAction<{orderId: string; message: string}>,
    ) {
      state.allOrders
        .find(it => it._id === payload.orderId)
        ?.chats.push(payload.message);
    },
  },
  extraReducers(builder) {
    builder
      .addCase(logout, () => initialState)
      .addCase(fetchOrders.pending, state => {
        state.loading = true;
      })
      .addCase(fetchOrders.fulfilled, (state, {payload}) => {
        state.loading = false;
        state.allOrders = payload.orders;
      })
      .addCase(fetchOrders.rejected, state => {
        state.loading = false;
      })
      .addCase(fetchOrder.fulfilled, (state, {payload}) => {
        saveOrder(state, payload.order);
      })
      .addCase(updateOrder.fulfilled, (state, {payload}) => {
        saveOrder(state, payload.updatedOrder);
      })
      .addCase(sendMessage.fulfilled, (state, {payload, meta}) => {
        const order = state.allOrders.find(it => it._id === meta.arg.orderId);
        if (order) {
          order.chats = payload.chats;
        }
      })
      .addCase(placeOrder.pending, state => {
        state.placing = true;
      })
      .addCase(placeOrder.fulfilled, (state, {payload}) => {
        state.placing = false;
        saveOrder(state, payload.order);
      })
      .addCase(placeOrder.rejected, state => {
        state.placing = false;
      });
  },
});

export const {messageReceived} = orderSlice.actions;
export default orderSlice.reducer;
