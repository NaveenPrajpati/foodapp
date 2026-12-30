import axios, {InternalAxiosRequestConfig} from 'axios';
import {createAsyncThunk} from '@reduxjs/toolkit';
import {API_URL} from '../config';

export type Tokens = {token?: string; refreshToken?: string};

type Session = {
  getTokens: () => Tokens;
  saveTokens: (tokens: Tokens) => void;
  expire: () => void;
};

// Set by the store. Importing the store here would be a circular import.
let session: Session = {
  getTokens: () => ({}),
  saveTokens: () => {},
  expire: () => {},
};

export const connectSession = (value: Session) => {
  session = value;
};

export const getToken = () => session.getTokens().token;

// Free hosting can take most of a minute to wake up.
const TIMEOUT_MS = 60_000;

export const api = axios.create({baseURL: API_URL, timeout: TIMEOUT_MS});

api.interceptors.request.use(config => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let renewing: Promise<void> | undefined;

const requestNewTokens = async () => {
  try {
    const {refreshToken} = session.getTokens();
    const {data} = await axios.post<Tokens>(
      `${API_URL}/auth/refresh`,
      {refreshToken},
      {timeout: TIMEOUT_MS},
    );
    session.saveTokens(data);
  } catch (error) {
    // Only the server refusing ends the session; being offline does not.
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      session.expire();
    }
    throw error;
  }
};

/** Renews the access token. Calls made at the same time share one request. */
export const renewTokens = () => {
  renewing ??= requestNewTokens().finally(() => {
    renewing = undefined;
  });
  return renewing;
};

type RetriableConfig = InternalAxiosRequestConfig & {retried?: boolean};

api.interceptors.response.use(undefined, async error => {
  const config = error.config as RetriableConfig | undefined;
  if (error.response?.status !== 401 || !config || config.retried) {
    throw error;
  }
  try {
    await renewTokens();
  } catch {
    throw error;
  }
  config.retried = true;
  return api(config);
});

export const errorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Check your connection.';
    }
    const message = error.response.data?.error;
    if (typeof message === 'string') {
      return message;
    }
  }
  return 'Something went wrong, please try again';
};

export type ApiError = {error: string};

/** An async thunk for one API call, rejecting with a message fit to show. */
export const apiThunk = <Result, Arg = void>(
  type: string,
  request: (arg: Arg) => Promise<{data: Result}>,
) =>
  createAsyncThunk<Result, Arg, {rejectValue: ApiError}>(
    type,
    async (arg, {rejectWithValue}) => {
      try {
        const {data} = await request(arg);
        return data as any; // RTK cannot infer this through the generic
      } catch (error) {
        return rejectWithValue({error: errorMessage(error)});
      }
    },
  );
