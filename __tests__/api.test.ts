import axios, {AxiosError, AxiosHeaders} from 'axios';
import {api, connectSession, errorMessage, Tokens} from '../src/services/api';

const failure = (config: any, status: number, error: string) =>
  new AxiosError('failed', undefined, config, undefined, {
    status,
    data: {error},
    statusText: '',
    headers: {},
    config,
  });

let tokens: Tokens;
const expire = jest.fn();

beforeEach(() => {
  tokens = {token: 'old', refreshToken: 'r1'};
  expire.mockClear();
  connectSession({
    getTokens: () => tokens,
    saveTokens: value => {
      tokens = value;
    },
    expire,
  });
  api.defaults.adapter = async config => {
    if (config.headers.Authorization !== 'Bearer new') {
      throw failure(config, 401, 'Session expired');
    }
    return {data: 'ok', status: 200, statusText: '', headers: {}, config};
  };
});

afterEach(() => jest.restoreAllMocks());

test('an expired token is renewed once and the calls are retried', async () => {
  const post = jest
    .spyOn(axios, 'post')
    .mockResolvedValue({data: {token: 'new', refreshToken: 'r2'}});
  const results = await Promise.all([api.get('/a'), api.get('/b')]);
  expect(results.map(it => it.data)).toEqual(['ok', 'ok']);
  expect(post).toHaveBeenCalledTimes(1);
  expect(tokens).toEqual({token: 'new', refreshToken: 'r2'});
});

test('the session ends only when the server refuses to renew it', async () => {
  const config = {headers: new AxiosHeaders()};
  const post = jest
    .spyOn(axios, 'post')
    .mockRejectedValue(new AxiosError('Network Error'));
  await expect(api.get('/a')).rejects.toThrow();
  expect(expire).not.toHaveBeenCalled();

  post.mockRejectedValue(failure(config, 401, 'Session expired'));
  await expect(api.get('/a')).rejects.toThrow();
  expect(expire).toHaveBeenCalledTimes(1);
});

test('error messages are always readable text', () => {
  const config = {headers: new AxiosHeaders()};
  expect(errorMessage(failure(config, 409, 'Kitchen is closed'))).toBe(
    'Kitchen is closed',
  );
  expect(errorMessage(new AxiosError('Network Error'))).toMatch(/connection/);
  expect(errorMessage(new Error('x'))).toMatch(/went wrong/);
});
