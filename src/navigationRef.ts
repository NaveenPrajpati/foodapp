import {createNavigationContainerRef} from '@react-navigation/native';
import {StackParams} from './navigation';

export const navigationRef = createNavigationContainerRef<StackParams>();

/** True while the chat of this order is on screen. */
export const isChatOpen = (orderId: string) => {
  const route = navigationRef.isReady() && navigationRef.getCurrentRoute();
  return (
    !!route &&
    route.name === 'ChatScreen' &&
    (route.params as StackParams['ChatScreen']).orderId === orderId
  );
};
