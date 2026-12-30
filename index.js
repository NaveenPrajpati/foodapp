import 'react-native-gesture-handler'; // must come first
import {AppRegistry} from 'react-native';
import notifee from '@notifee/react-native';
import App from './App';
import {name as appName} from './app.json';

// Notifee needs a handler. Pressing a notification opens the app by itself.
notifee.onBackgroundEvent(async () => {});

AppRegistry.registerComponent(appName, () => App);
