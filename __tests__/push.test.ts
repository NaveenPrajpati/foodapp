import {AppState} from 'react-native';
import {getApps} from '@react-native-firebase/app';
import {
  deleteToken,
  getInitialNotification,
  onNotificationOpenedApp,
  onTokenRefresh,
} from '@react-native-firebase/messaging';
import {api, connectSession} from '../src/services/api';
import {
  isShownByPush,
  listenForPushTaps,
  startPush,
} from '../src/services/push.android';

jest.mock('@react-native-firebase/app', () => ({getApps: jest.fn(() => [{}])}));
jest.mock('@react-native-firebase/messaging', () => ({
  getMessaging: () => 'messaging',
  getToken: jest.fn(async () => 'phone-1'),
  deleteToken: jest.fn(async () => {}),
  onTokenRefresh: jest.fn(() => jest.fn()),
  getInitialNotification: jest.fn(async () => ({data: {orderId: 'o1'}})),
  onNotificationOpenedApp: jest.fn(() => jest.fn()),
}));

let session: string | undefined = 't1';
const post = jest.spyOn(api, 'post').mockResolvedValue({data: {ok: true}});
const settle = () =>
  new Promise<void>(resolve => setTimeout(() => resolve(), 0));

beforeAll(() =>
  connectSession({
    getTokens: () => ({token: session}),
    saveTokens: () => {},
    expire: () => {},
  }),
);

test('does nothing without a Firebase setup', () => {
  (getApps as jest.Mock).mockReturnValueOnce([]);
  expect(startPush()).toBeUndefined();
  expect(post).not.toHaveBeenCalled();
  expect(isShownByPush()).toBe(false);
});

test('tells what a tapped notification is about', async () => {
  const open = jest.fn();
  (getApps as jest.Mock).mockReturnValueOnce([]);
  listenForPushTaps(open)();
  expect(getInitialNotification).not.toHaveBeenCalled();

  listenForPushTaps(open); // a tap started the app
  await settle();
  expect(open.mock.calls).toEqual([[{orderId: 'o1'}]]);
  const [, onTap] = (onNotificationOpenedApp as jest.Mock).mock.calls[0];
  onTap({data: {ticketId: 't1'}});
  expect(open).toHaveBeenLastCalledWith({ticketId: 't1'});
});

test('registers the phone, and forgets it only after logging out', async () => {
  const stop = startPush()!;
  await settle();
  expect(post).toHaveBeenLastCalledWith('/common/devices', {token: 'phone-1'});
  (onTokenRefresh as jest.Mock).mock.calls[0][1]('phone-2');
  await settle();
  expect(post).toHaveBeenLastCalledWith('/common/devices', {token: 'phone-2'});

  // An open app shows its own notifications, Android does it for a closed one.
  AppState.currentState = 'active';
  expect(isShownByPush()).toBe(false);
  AppState.currentState = 'background';
  expect(isShownByPush()).toBe(true);

  stop(); // Android closed the app
  await settle();
  expect(deleteToken).not.toHaveBeenCalled();
  session = undefined;
  stop();
  await settle();
  expect(deleteToken).toHaveBeenCalledWith('messaging');
  expect(isShownByPush()).toBe(false);
});
