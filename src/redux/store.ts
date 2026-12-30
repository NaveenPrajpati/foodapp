import {combineReducers, configureStore} from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistReducer,
  persistStore,
} from 'redux-persist';
import {useDispatch, useSelector} from 'react-redux';
import {connectSession} from '../services/api';
import {showToast} from '../utils/toast';
import cartSlice from './slices/cartSlice';
import customerSlice, {logout, setTokens} from './slices/customerSlice';
import dashboardSlice from './slices/dashboardSlice';
import orderSlice from './slices/orderSlice';
import {toastMiddleware} from './toastMiddleware';

const rootReducer = combineReducers({
  dashboard: dashboardSlice,
  cartReducer: cartSlice,
  userReducer: customerSlice,
  orders: orderSlice,
});

const persistedReducer = persistReducer(
  {
    key: 'root',
    storage: AsyncStorage,
    whitelist: ['userReducer', 'cartReducer'],
  },
  rootReducer,
);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          FLUSH,
          REHYDRATE,
          PAUSE,
          PERSIST,
          PURGE,
          REGISTER,
          'orders/placeOrder/pending', // its argument is a FormData
          'orders/placeOrder/fulfilled',
          'orders/placeOrder/rejected',
        ],
      },
    }).concat(toastMiddleware),
});

connectSession({
  getTokens: () => store.getState().userReducer,
  saveTokens: tokens => store.dispatch(setTokens(tokens)),
  expire: () => {
    if (store.getState().userReducer.isLogin) {
      store.dispatch(logout());
      showToast('info', 'Please log in again');
    }
  },
});

export const persistor = persistStore(store);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
