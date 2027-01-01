import {useCallback, useEffect} from 'react';
import {isChatOpen} from '../navigationRef';
import {setKitchenStatus} from '../redux/slices/dashboardSlice';
import {messageReceived} from '../redux/slices/orderSlice';
import {store, useAppDispatch, useAppSelector} from '../redux/store';
import {fetchOrder, fetchOrders} from '../services/operations/orderOperations';
import {startPush} from '../services/push';
import {
  useCatchUp,
  useSocketConnection,
  useSocketEvent,
} from '../services/socket';
import {orderStatusLabel} from '../utils/constants';
import {Kitchen, OrderStatus} from '../utils/types';
import {
  askForNotifications,
  onDisplayNotification,
} from '../utils/utilityFunctions';

type StatusEvent = {orderId: string; orderNumber: number; status: OrderStatus};
type MessageEvent = {orderId: string; message: string};
type PaymentEvent = {orderId: string; orderNumber: number; message: string};
type DishEvent = {kitchen: string; dishName: string; kitchenname: string};
type NewsEvent = {title: string; body: string; ticketId?: string};
type KitchenEvent = {kitchen: string; status: Kitchen['status']};

const showNews = ({title, body, ticketId}: NewsEvent) => {
  onDisplayNotification(title, body, ticketId ? {ticketId} : {});
};

/** Applies live events from the server for as long as the app is open. */
export const useRealtimeUpdates = () => {
  const dispatch = useAppDispatch();
  const token = useAppSelector(state => state.userReducer.token);
  useSocketConnection(token);

  const isLogin = !!token;
  useCatchUp(
    useCallback(() => {
      if (isLogin) {
        dispatch(fetchOrders());
      }
    }, [dispatch, isLogin]),
  );
  useEffect(() => {
    if (!isLogin) {
      return undefined;
    }
    askForNotifications();
    return startPush(); // stops when the customer logs out
  }, [isLogin]);

  useSocketEvent(
    'updatedOrderStatus',
    useCallback(
      ({orderId, orderNumber, status}: StatusEvent) => {
        dispatch(fetchOrder(orderId));
        onDisplayNotification(
          `Order #${orderNumber}`,
          orderStatusLabel[status] ?? status,
          {orderId},
        );
      },
      [dispatch],
    ),
  );

  useSocketEvent(
    'paymentUpdated',
    useCallback(
      ({orderId, orderNumber, message}: PaymentEvent) => {
        dispatch(fetchOrder(orderId));
        onDisplayNotification(`Order #${orderNumber}`, message, {orderId});
      },
      [dispatch],
    ),
  );

  useSocketEvent(
    'receiveMessage',
    useCallback(
      (event: MessageEvent) => {
        dispatch(messageReceived(event));
        if (!isChatOpen(event.orderId)) {
          const separator = event.message.indexOf(':');
          onDisplayNotification(
            event.message.startsWith('kitchen')
              ? 'Message from the kitchen'
              : 'Message from your delivery agent',
            event.message.slice(separator + 1),
            {event: 'receiveMessage', orderId: event.orderId},
          );
        }
      },
      [dispatch],
    ),
  );

  useSocketEvent('notice', showNews);
  useSocketEvent('ticketUpdated', showNews);

  useSocketEvent(
    'newDishAdded',
    useCallback(({kitchen, dishName, kitchenname}: DishEvent) => {
      // The server tells every customer, but most kitchens are far away.
      const {allKitchens} = store.getState().dashboard;
      if (allKitchens.some(it => it._id === kitchen)) {
        onDisplayNotification(dishName, `New at ${kitchenname}`);
      }
    }, []),
  );

  useSocketEvent(
    'kitchenStatus',
    useCallback(
      (event: KitchenEvent) => {
        dispatch(setKitchenStatus(event));
      },
      [dispatch],
    ),
  );
};
