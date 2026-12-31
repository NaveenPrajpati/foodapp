import {AppState} from 'react-native';
import {getApps} from '@react-native-firebase/app';
import {
  deleteToken,
  getMessaging,
  getToken,
  onTokenRefresh,
} from '@react-native-firebase/messaging';
import {api, getToken as getSession} from './api';

let registered = false;
let queue: Promise<unknown> = Promise.resolve();

// One at a time, so logging out and in again ends with a working token.
const run = (task: () => Promise<unknown>) => {
  queue = queue
    .then(task)
    .catch(error => console.warn('Push notifications:', error));
};

const save = async (token: string) => {
  await api.post('/common/devices', {token});
  registered = true;
};

/** Gets this phone notifications for the logged-in account until it logs out. */
export const startPush = () => {
  if (!getApps().length) {
    return undefined; // built without google-services.json
  }
  const messaging = getMessaging();
  run(async () => save(await getToken(messaging)));
  const stopListening = onTokenRefresh(messaging, token =>
    run(() => save(token)),
  );
  return () => {
    stopListening();
    // Android also ends here when it closes the app, which must keep them.
    if (!getSession()) {
      registered = false;
      run(() => deleteToken(messaging));
    }
  };
};

/** True when Android shows the server's notification, so the app should not. */
export const isShownByPush = () =>
  registered && AppState.currentState !== 'active';
