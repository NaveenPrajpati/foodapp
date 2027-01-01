import 'react-native-gesture-handler'; // must come first
import {AppRegistry} from 'react-native';
import notifee from '@notifee/react-native';
import App from './App';
import {name as appName} from './app.json';
import {handlePress} from './src/notificationTaps';

notifee.onBackgroundEvent(async event => handlePress(event));

AppRegistry.registerComponent(appName, () => App);
