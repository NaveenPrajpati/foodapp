const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const {withNativeWind} = require('nativewind/metro');

const config = mergeConfig(getDefaultConfig(__dirname), {});

// inlineRem keeps sizes the same as on the web: p-4 is 16.
module.exports = withNativeWind(config, {
  input: './global.css',
  inlineRem: 16,
});
