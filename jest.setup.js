/* eslint-env jest */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@notifee/react-native', () =>
  require('@notifee/react-native/jest-mock'),
);
jest.mock('react-native-reanimated', () => {
  const mock = require('react-native-reanimated/mock');
  // The drawer checks this to tell Reanimated 3 from version 1.
  mock.isConfigured = mock.default.isConfigured = () => true;
  return mock;
});
jest.mock('react-native-splash-screen', () => ({hide: jest.fn()}));
jest.mock('react-native-notification-sounds', () => ({
  getNotifications: jest.fn(async () => []),
}));
jest.mock('react-native-geolocation-service', () => ({
  requestAuthorization: jest.fn(async () => 'granted'),
  getCurrentPosition: jest.fn((_success, failure) => failure?.(new Error())),
}));
jest.mock('react-native-fs', () => ({}));
jest.mock('react-native-razorpay', () => ({open: jest.fn()}));
jest.mock('react-native-maps', () => {
  const {View} = require('react-native');
  return {__esModule: true, default: View, Marker: View, Polyline: View};
});
jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(async () => ({didCancel: true})),
}));
jest.mock('socket.io-client', () => ({
  io: () => ({
    on: jest.fn(),
    off: jest.fn(),
    connect: jest.fn(),
    disconnect: jest.fn(),
  }),
}));
