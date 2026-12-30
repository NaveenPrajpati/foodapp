const reactNative = require('@react-native/eslint-config/flat');

module.exports = [
  {ignores: ['android/**', 'ios/**', 'node_modules/**']},
  ...reactNative,
  {files: ['jest.setup.js'], languageOptions: {globals: {jest: 'readonly'}}},
];
