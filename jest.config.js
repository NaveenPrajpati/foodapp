module.exports = {
  preset: 'react-native',
  setupFiles: ['./node_modules/react-native-gesture-handler/jestSetup.js'],
  setupFilesAfterEnv: ['./jest.setup.js'],
  // These packages ship code that has to be compiled first.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native|@react-navigation|@react-native-community|nativewind|@notifee|redux-persist|react-redux|@reduxjs/toolkit|immer)/|(@react-native[^/]*|react-native-[^/]*)/)',
  ],
};
