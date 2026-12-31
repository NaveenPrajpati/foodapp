import React from 'react';
import {Image, Text, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Kitchen} from '../utils/types';
import {formatTime} from '../utils/utilityFunctions';
import AppText from './AppText';
import Card from './Card';
import FavouriteButton from './FavouriteButton';
import Stars from './Stars';

/** "6.3 km away · ₹70 delivery", when the server knows the address. */
export const deliveryText = ({
  distanceKm,
  deliveryFee,
  estimateMinutes,
}: Kitchen) =>
  distanceKm === undefined
    ? undefined
    : [
        `${distanceKm} km away`,
        `₹${deliveryFee} delivery`,
        estimateMinutes && `about ${estimateMinutes} min`,
      ]
        .filter(Boolean)
        .join(' · ');

export const openText = ({status, openingTime, takesLaterOrders}: Kitchen) => {
  if (status === 'open') {
    return 'Open';
  }
  const text = openingTime
    ? `Closed, opens at ${formatTime(openingTime)}`
    : 'Closed';
  return takesLaterOrders ? `${text}. You can order for later.` : text;
};

export default function KitchenCard({kitchen}: {kitchen: Kitchen}) {
  const navigation = useNavigation();
  const isOpen = kitchen.status === 'open';
  return (
    <Card className="m-1 flex-row items-center">
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`${kitchen.kitchenname} page`}
        className="flex-1 flex-row items-center"
        onPress={() =>
          navigation.navigate('KitchenPage', {kitchenId: kitchen._id})
        }>
        <Image
          source={{uri: kitchen.kitchenImg}}
          className={`h-16 w-16 rounded-xl bg-gray-200 ${
            isOpen ? '' : 'opacity-40'
          }`}
        />
        <View className="ml-3 flex-1">
          <View className="flex-row items-center justify-between">
            <AppText
              className="mr-2 flex-1 text-lg font-semibold"
              numberOfLines={1}>
              {kitchen.kitchenname}
            </AppText>
            <Stars ratings={kitchen.ratings} />
          </View>
          <Text className={isOpen ? 'text-green-600' : 'text-red-500'}>
            {openText(kitchen)}
          </Text>
          {deliveryText(kitchen) && <AppText>{deliveryText(kitchen)}</AppText>}
        </View>
      </TouchableOpacity>
      <FavouriteButton kitchen={kitchen} />
    </Card>
  );
}
