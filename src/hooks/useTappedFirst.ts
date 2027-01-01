import {useEffect, useMemo} from 'react';
import {useNavigation, useRoute} from '@react-navigation/native';
import {Order} from '../utils/types';

/** Puts the order of a tapped notification first, until the screen is left. */
export const useTappedFirst = (orders: Order[]) => {
  const navigation = useNavigation();
  const {params} = useRoute();
  const tapped = (params as {orderId?: string} | undefined)?.orderId;

  useEffect(
    () =>
      navigation.addListener('blur', () =>
        navigation.setParams({orderId: undefined}),
      ),
    [navigation],
  );

  const sorted = useMemo(
    () => [
      ...orders.filter(({_id}) => _id === tapped),
      ...orders.filter(({_id}) => _id !== tapped),
    ],
    [orders, tapped],
  );
  return {orders: sorted, tapped};
};
