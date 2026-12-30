import {isFulfilled, isRejectedWithValue, Middleware} from '@reduxjs/toolkit';
import {showToast} from '../utils/toast';

/** Shows the server's message for every finished API call that has one. */
export const toastMiddleware: Middleware = () => next => action => {
  const result = next(action);
  if (isRejectedWithValue(action)) {
    showToast('error', (action.payload as {error: string}).error);
  } else if (isFulfilled(action)) {
    const {message} = (action.payload ?? {}) as {message?: unknown};
    if (typeof message === 'string') {
      showToast('success', message);
    }
  }
  return result;
};
