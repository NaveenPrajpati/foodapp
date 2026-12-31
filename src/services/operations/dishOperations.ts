import {Kitchen} from '../../utils/types';
import {api, apiThunk} from '../api';

/** The kitchens that deliver to a point, or all of them without one. */
export const fetchKitchens = apiThunk<
  Kitchen[],
  {lat: number; lon: number} | undefined
>('kitchen/getAllKitchens', params =>
  api.get('/customer/allKitchens', {params}),
);
