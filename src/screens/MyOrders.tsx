import React, {useCallback, useState} from 'react';
import {FlatList} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import Message from '../components/Message';
import CancelModal from '../components/modals/CancelModal';
import OrderCard from '../components/OrderCard';
import {useTappedFirst} from '../hooks/useTappedFirst';
import {setCart} from '../redux/slices/cartSlice';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {fetchOrders, updateOrder} from '../services/operations/orderOperations';
import {reorderItems} from '../utils/menu';
import {showToast} from '../utils/toast';
import {Order} from '../utils/types';

const refundNote = ({paymentStatus, totalPrice, status}: Order) => {
  if (status !== 'awaiting payment' && paymentStatus === 'verified') {
    return `Your ₹${totalPrice} will be refunded.`;
  }
  return paymentStatus === 'unverified'
    ? 'We will check your receipt and refund you.'
    : undefined;
};

export default function MyOrders() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const {allOrders, loading} = useAppSelector(state => state.orders);
  const {orders, tapped} = useTappedFirst(allOrders);
  const {allKitchens} = useAppSelector(state => state.dashboard);
  const [cancelling, setCancelling] = useState<Order>();

  const {isLogin} = useAppSelector(state => state.userReducer);
  const load = useCallback(() => {
    if (isLogin) {
      dispatch(fetchOrders());
    }
  }, [dispatch, isLogin]);
  useFocusEffect(load);

  const orderAgain = (order: Order) => {
    const items = reorderItems(order, allKitchens);
    if (!items.length) {
      showToast(
        'info',
        'These dishes are not available at your address right now',
      );
      return;
    }
    if (items.length < order.dishes.length) {
      showToast('info', 'Some dishes are no longer available');
    }
    dispatch(setCart(items));
    navigation.navigate('CartPage');
  };

  if (!isLogin) {
    return (
      <Message
        text="Log in to see your orders"
        action="Log in"
        onAction={() => navigation.navigate('Login')}
      />
    );
  }
  return (
    <>
      <FlatList
        key={tapped} // starts at the top again
        className="flex-1 bg-white dark:bg-neutral-900"
        data={orders}
        keyExtractor={order => order._id}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={
          loading ? undefined : (
            <Message text="You have not ordered anything yet" />
          )
        }
        renderItem={({item}) => (
          <OrderCard
            order={item}
            onCancel={() => setCancelling(item)}
            onReorder={() => orderAgain(item)}
          />
        )}
      />
      {cancelling && (
        <CancelModal
          note={refundNote(cancelling)}
          onClose={() => setCancelling(undefined)}
          onConfirm={reason => {
            dispatch(
              updateOrder({
                id: cancelling._id,
                data: {status: 'cancelled', reason},
              }),
            );
            setCancelling(undefined);
          }}
        />
      )}
    </>
  );
}
