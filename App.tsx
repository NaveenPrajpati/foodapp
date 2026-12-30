import './global.css';
import React from 'react';
import {KeyboardAvoidingView, Platform, StyleSheet} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Provider} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';
import Toast from 'react-native-toast-message';
import Routes from './src/Routes';
import {persistor, store} from './src/redux/store';

export default function App() {
  return (
    <GestureHandlerRootView style={styles.app}>
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            {/* Android draws the keyboard over the app, so make room for it. */}
            <KeyboardAvoidingView
              behavior="padding"
              enabled={Platform.OS === 'android'}
              style={styles.app}>
              <Routes />
            </KeyboardAvoidingView>
            <Toast />
          </PersistGate>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({app: {flex: 1}});
