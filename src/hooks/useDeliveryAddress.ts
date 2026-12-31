import {useAppSelector} from '../redux/store';
import {Address} from '../utils/types';

/** Where the customer wants the food: the address they chose, or the first. */
export const useDeliveryAddress = () => {
  const {userData, addressId, guestPlace} = useAppSelector(
    state => state.userReducer,
  );
  const addresses = userData?.address ?? [];
  const chosen = addresses.findIndex(it => it._id === addressId);
  const index = Math.max(chosen, 0);
  const guestAddress: Address | undefined = guestPlace && {
    _id: 'guest',
    address: guestPlace.display_name ?? 'the place you chose',
    location: {coordinates: [guestPlace.longitude, guestPlace.latitude]},
  };
  return {
    addresses,
    index,
    address: userData ? addresses.at(index) : guestAddress,
  };
};
