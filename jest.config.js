module.exports = {
  preset: '@react-native/jest-preset',
  resolver: 'react-native-reanimated/jest/resolver.js',
  setupFiles: ['./node_modules/react-native-gesture-handler/jestSetup.js'],
  setupFilesAfterEnv: ['./jest.setup.js'],
  // These packages ship code that has to be compiled first.
  transformIgnorePatterns: [
    'node_modules/(?!((@|jest-)?react-native[^/]*|@react-navigation|@notifee|@dr.pogodin|nativewind|react-redux|@reduxjs/toolkit|immer|redux-persist|standard-navigation)/)',
  ],
};
