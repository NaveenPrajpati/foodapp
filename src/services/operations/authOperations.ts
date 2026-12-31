import {ACCOUNT_ROLE} from '../../config';
import {Customer} from '../../utils/types';
import {api, apiThunk} from '../api';

type AuthResult = {
  message: string;
  token: string;
  refreshToken: string;
  customer: Customer;
};

export const loginUser = apiThunk<
  AuthResult,
  {phone: string; password: string}
>('auth/loginUser', data => api.post('/auth/loginCustomer', data));

export const registerUser = apiThunk<
  AuthResult,
  {
    name: string;
    phone: string;
    email: string;
    password: string;
    referralCode?: string;
  }
>('auth/registerUser', data => api.post('/auth/registerCustomer', data));

export const requestPasswordReset = apiThunk<{message: string}, string>(
  'auth/forgotPassword',
  phone => api.post('/auth/forgotPassword', {role: ACCOUNT_ROLE, phone}),
);

export const resetPassword = apiThunk<
  {message: string},
  {phone: string; otp: string; password: string}
>('auth/resetPassword', data =>
  api.post('/auth/resetPassword', {role: ACCOUNT_ROLE, ...data}),
);
