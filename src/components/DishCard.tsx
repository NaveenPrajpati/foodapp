import React from 'react';
import {Image, Text, TouchableOpacity, View} from 'react-native';
import {optionPrice} from '../utils/pricing';
import {Dish} from '../utils/types';
import AppText from './AppText';
import Card from './Card';
import Stars from './Stars';

type DishCardProps = {
  dish: Dish;
  kitchenname?: string;
  disabled: boolean;
  onPress: () => void;
  className: string;
};

export default function DishCard({
  dish,
  kitchenname,
  disabled,
  onPress,
  className,
}: DishCardProps) {
  const price = optionPrice(dish, 0);
  const fullPrice = dish.availableOptions[0]?.price ?? dish.price ?? 0;
  return (
    <Card className={`${className} ${disabled ? 'opacity-40' : ''}`}>
      <TouchableOpacity disabled={disabled} onPress={onPress}>
        <Image
          source={{uri: dish.imagePath}}
          className="h-28 w-full rounded-xl"
        />
        <AppText className="mt-1 font-semibold" numberOfLines={1}>
          {dish.name}
        </AppText>
        {kitchenname && (
          <Text className="text-xs text-gray-500" numberOfLines={1}>
            {kitchenname}
            {disabled && ' · Closed'}
          </Text>
        )}
        <View className="flex-row justify-between">
          <AppText>
            ₹{price}
            {price < fullPrice && (
              <Text className="text-gray-400 line-through"> ₹{fullPrice}</Text>
            )}
          </AppText>
          <Stars ratings={dish.ratings} />
        </View>
        <Text className="text-xs text-gray-500">
          {dish.isVeg === false ? 'Non-veg' : 'Veg'}
          {dish.makingTime ? ` · ${dish.makingTime} min` : ''}
        </Text>
      </TouchableOpacity>
    </Card>
  );
}
