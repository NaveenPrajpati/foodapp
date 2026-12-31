// Push notifications are only set up for Android so far, see the foodAppServer
// README. src/services/push.ts is what iPhones use instead.
const androidOnly = {platforms: {ios: null}};

module.exports = {
  dependencies: {
    '@react-native-firebase/app': androidOnly,
    '@react-native-firebase/messaging': androidOnly,
  },
};
