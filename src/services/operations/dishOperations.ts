import {Kitchen} from '../../utils/types';
import {api, apiThunk} from '../api';

export const fetchKitchens = apiThunk<Kitchen[]>('kitchen/getAllKitchens', () =>
  api.get('/customer/allKitchens'),
);
