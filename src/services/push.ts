// Used on iPhones, where push notifications are not set up yet.
// push.android.ts is the real one.

import {NotificationData} from '../utils/types';

export const startPush = () => {};

export const listenForPushTaps = (
  _open: (data?: NotificationData) => void,
): (() => void) => {
  return () => {};
};

export const isShownByPush = () => false;
