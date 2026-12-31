import {Address, Customer} from '../../utils/types';
import {api, apiThunk} from '../api';

type CustomerChange =
  | {name: string; email?: string}
  | {addAddress: Omit<Address, '_id'>}
  | {removeAddress: {_id: string}}
  | {addFavourite: string}
  | {removeFavourite: string};

export const editUser = apiThunk<
  {message: string; data: Customer},
  {userId: string; data: CustomerChange}
>('user/editUser', ({userId, data}) =>
  api.patch(`/customer/update/${userId}`, data),
);

export const deleteAccount = apiThunk<{message: string}>(
  'user/deleteAccount',
  () => api.delete('/auth/deleteCustomer'),
);
