import {useAppSelector} from '../redux/store';

/** Where the customer wants the food: the address they chose, or the first. */
export const useDeliveryAddress = () => {
  const {userData, addressId} = useAppSelector(state => state.userReducer);
  const addresses = userData?.address ?? [];
  const chosen = addresses.findIndex(it => it._id === addressId);
  const index = Math.max(chosen, 0);
  return {addresses, index, address: addresses.at(index)};
};
