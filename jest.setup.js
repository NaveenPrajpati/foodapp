jest.mock('./global.css', () => ({}));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);
jest.mock('@notifee/react-native', () =>
  require('@notifee/react-native/jest-mock'),
);
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('react-native-splash-screen', () => ({hide: jest.fn()}));
jest.mock('@react-native-community/geolocation', () => ({
  setRNConfiguration: jest.fn(),
  requestAuthorization: jest.fn(success => success()),
  getCurrentPosition: jest.fn((_success, failure) => failure?.(new Error())),
}));
jest.mock('@dr.pogodin/react-native-fs', () => ({}));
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
// Tests do not load the stylesheet, so there is no theme to switch.
jest.mock('nativewind', () => {
  const colorScheme = {setColorScheme: jest.fn()};
  return {
    ...jest.requireActual('nativewind'),
    useColorScheme: () => colorScheme,
  };
});
// The real stars follow the finger, which tests cannot do.
jest.mock('react-native-star-rating-widget', () => {
  const {View} = require('react-native');
  return {
    __esModule: true,
    default: ({onChange}) => <View testID="stars" onChange={onChange} />,
  };
});
