import {NavigatorScreenParams} from '@react-navigation/native';
import {Place} from './utils/types';

export type TabParams = {
  Dashboard: undefined;
  MyOrders: {orderId?: string} | undefined;
};
export type DrawerParams = {Home: NavigatorScreenParams<TabParams> | undefined};
export type StackParams = {
  Onboarding: undefined;
  Login: undefined;
  Signup: undefined;
  ForgetPassword: undefined;
  RootStack: NavigatorScreenParams<DrawerParams> | undefined;
  KitchenPage: {kitchenId: string};
  CartPage: undefined;
  CheckoutPage: undefined;
  ChatScreen: {orderId: string};
  AddressList: {place?: Place} | undefined;
  MapPicker: undefined;
  TrackOrder: {orderId: string};
  Profile: undefined;
  Help: {orderId?: string} | undefined;
  HelpRequest: {ticketId: string};
  Invite: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends StackParams {}
  }
}
