import {Kitchen, Review} from '../../utils/types';
import {api, apiThunk} from '../api';

export const fetchReviews = (kitchenId: string, page: number) =>
  api.get<{reviews: Review[]; hasMore: boolean}>(
    `/customer/kitchens/${kitchenId}/reviews`,
    {params: {page}},
  );

/** The times a customer can order for, as dates. */
export const fetchOrderTimes = (kitchenId: string) =>
  api.get<string[]>(`/customer/kitchens/${kitchenId}/times`);

/** The kitchens that deliver to a point, or all of them without one. */
export const fetchKitchens = apiThunk<
  Kitchen[],
  {lat: number; lon: number} | undefined
>('kitchen/getAllKitchens', params =>
  api.get('/customer/allKitchens', {params}),
);
