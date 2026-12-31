import React from 'react';
import {TouchableOpacity} from 'react-native';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {editUser} from '../services/operations/userOperation';
import {Kitchen} from '../utils/types';
import VectorIcon from './VectorIcon';

export default function FavouriteButton({kitchen}: {kitchen: Kitchen}) {
  const dispatch = useAppDispatch();
  const {userData} = useAppSelector(state => state.userReducer);
  if (!userData) {
    return null;
  }
  const {_id, kitchenname} = kitchen;
  const isFavourite = !!userData.favourites?.includes(_id);
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={
        isFavourite
          ? `Remove ${kitchenname} from favourites`
          : `Add ${kitchenname} to favourites`
      }
      hitSlop={8}
      className="p-2"
      onPress={() =>
        dispatch(
          editUser({
            userId: userData._id,
            data: isFavourite ? {removeFavourite: _id} : {addFavourite: _id},
          }),
        )
      }>
      <VectorIcon
        iconName={isFavourite ? 'heart' : 'heart-o'}
        size={22}
        color={isFavourite ? '#ef4444' : 'gray'}
      />
    </TouchableOpacity>
  );
}
