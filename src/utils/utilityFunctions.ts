import {Image, Linking, PermissionsAndroid, Platform} from 'react-native';
import notifee, {AndroidImportance} from '@notifee/react-native';
import Geolocation from '@react-native-community/geolocation';
import {
  copyFile,
  copyFileRes,
  DocumentDirectoryPath,
  downloadFile,
  DownloadDirectoryPath,
} from '@dr.pogodin/react-native-fs';
import {isShownByPush} from '../services/push';
import {showToast} from './toast';
import {Coordinates, NotificationData} from './types';

// The permission is asked for below, with a reason.
Geolocation.setRNConfiguration({
  skipPermissionRequests: true,
  authorizationLevel: 'whenInUse',
});

export const requestLocationPermission = async () => {
  if (Platform.OS === 'ios') {
    return new Promise<boolean>(resolve => {
      Geolocation.requestAuthorization(
        () => resolve(true),
        () => resolve(false),
      );
    });
  }
  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    {
      title: 'Location permission',
      message: 'This app needs your location to find your address',
      buttonNegative: 'Cancel',
      buttonPositive: 'OK',
    },
  );
  return granted === PermissionsAndroid.RESULTS.GRANTED;
};

/** The current position, or undefined if it is not allowed or not available. */
export const currentPosition = async () => {
  if (!(await requestLocationPermission())) {
    return undefined;
  }
  return new Promise<{latitude: number; longitude: number} | undefined>(
    resolve => {
      Geolocation.getCurrentPosition(
        ({coords}) => resolve(coords),
        () => resolve(undefined),
        {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
      );
    },
  );
};

let channel: Promise<string> | undefined;

const createChannel = () =>
  notifee.createChannel({
    id: 'orders',
    name: 'Orders and messages',
    sound: 'default',
    importance: AndroidImportance.HIGH,
    vibration: true,
  });

/**
 * Asked once after login. Asking again for each notification would pull the
 * app to the front when it is in the background.
 */
export const askForNotifications = () => {
  // Push notifications use the channel too, and cannot create it.
  channel ??= createChannel();
  channel
    .then(() => notifee.requestPermission())
    .catch(error => {
      channel = undefined;
      console.warn('Could not set up notifications', error);
    });
};

export const onDisplayNotification = async (
  title: string,
  body: string,
  data: NotificationData = {},
) => {
  if (isShownByPush()) {
    return;
  }
  try {
    channel ??= createChannel();
    await notifee.displayNotification({
      title,
      body,
      data,
      android: {
        channelId: await channel,
        color: '#6495ed',
        pressAction: {id: 'default'},
      },
      ios: {sound: 'default'},
    });
  } catch (error) {
    channel = undefined;
    console.warn('Could not show the notification', error);
  }
};

const twoDigits = (value: number) => String(value).padStart(2, '0');

export const formatTime = (value: string | number | Date) => {
  const date = new Date(value);
  const hours = date.getHours();
  return `${twoDigits(hours % 12 || 12)}:${twoDigits(date.getMinutes())} ${
    hours >= 12 ? 'PM' : 'AM'
  }`;
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const dayLabel = (value: string | number | Date) => {
  const date = new Date(value);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  switch (date.toDateString()) {
    case new Date().toDateString():
      return 'Today';
    case tomorrow.toDateString():
      return 'Tomorrow';
    default:
      return `${DAYS[date.getDay()]} ${date.getDate()}`;
  }
};

/** Only the time for today, otherwise the date too. */
export const formatDate = (value: string | number | Date) => {
  const date = new Date(value);
  if (date.toDateString() === new Date().toDateString()) {
    return formatTime(date);
  }
  const day = [
    twoDigits(date.getDate()),
    twoDigits(date.getMonth() + 1),
    String(date.getFullYear()).slice(-2),
  ].join('/');
  return `${day} ${formatTime(date)}`;
};

export const saveQrImage = async () => {
  const uri =
    Image.resolveAssetSource(require('../assets/images/qr.png'))?.uri ?? '';
  const toFile = `${
    Platform.OS === 'ios' ? DocumentDirectoryPath : DownloadDirectoryPath
  }/qr.png`;
  try {
    if (uri.startsWith('http')) {
      await downloadFile({fromUrl: uri, toFile}).promise; // from Metro
    } else if (Platform.OS === 'android') {
      await copyFileRes(`${uri}.png`, toFile); // from the installed app
    } else {
      await copyFile(uri, toFile);
    }
    showToast('success', 'QR code saved');
  } catch {
    showToast('error', 'Could not save the QR code');
  }
};

export const callPhone = (phone: string) => {
  Linking.openURL(`tel:${phone}`).catch(() =>
    showToast('error', 'Could not open the phone app', phone),
  );
};

/** Accounts start at 0,0 until a real location is saved. */
export const toCoordinates = (value?: number[]): Coordinates | undefined =>
  value?.length === 2 && (value[0] !== 0 || value[1] !== 0)
    ? [value[0], value[1]]
    : undefined;

export function decodePolyline(encoded: string) {
  const points: {latitude: number; longitude: number}[] = [];
  let index = 0;
  let latitude = 0;
  let longitude = 0;

  const nextValue = () => {
    let result = 0;
    let shift = 0;
    let chunk;
    do {
      chunk = encoded.charCodeAt(index++) - 63;
      result |= (chunk & 0x1f) << shift;
      shift += 5;
    } while (chunk >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };

  while (index < encoded.length) {
    latitude += nextValue();
    longitude += nextValue();
    points.push({latitude: latitude * 1e-5, longitude: longitude * 1e-5});
  }
  return points;
}
