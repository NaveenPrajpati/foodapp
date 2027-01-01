import {useEffect} from 'react';
import notifee, {Event, EventType} from '@notifee/react-native';
import {navigationRef} from './navigationRef';
import {getToken} from './services/api';
import {listenForPushTaps} from './services/push';
import {NotificationData} from './utils/types';

let waiting: NotificationData | undefined;

const open = ({event, orderId, ticketId}: NotificationData) => {
  if (ticketId) {
    navigationRef.navigate('HelpRequest', {ticketId});
  } else if (orderId && event === 'receiveMessage') {
    navigationRef.navigate('ChatScreen', {orderId});
  } else if (orderId) {
    navigationRef.navigate(
      'RootStack',
      {screen: 'Home', params: {screen: 'MyOrders', params: {orderId}}},
      {pop: true},
    );
  }
};

/** The tap that started the app has to wait until there are screens. */
export const openWaiting = () => {
  if (!waiting || !navigationRef.isReady()) {
    return;
  }
  const data = waiting;
  waiting = undefined;
  if (getToken()) {
    open(data);
  }
};

const openNotification = (data?: NotificationData) => {
  if (data) {
    waiting = data;
    openWaiting();
  }
};

/** For notifications that the app itself showed. */
export const handlePress = ({type, detail}: Event) => {
  if (type === EventType.PRESS) {
    openNotification(detail.notification?.data);
  }
};

/** Opens what a tapped notification is about. */
export const useNotificationTaps = () => {
  useEffect(() => {
    notifee
      .getInitialNotification()
      .then(initial => openNotification(initial?.notification.data))
      .catch(() => {});
    const stop = notifee.onForegroundEvent(handlePress);
    const stopPush = listenForPushTaps(openNotification);
    return () => {
      stop();
      stopPush();
    };
  }, []);
};
