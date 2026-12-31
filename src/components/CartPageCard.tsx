import React from 'react';
import {Image, TouchableOpacity, View} from 'react-native';
import {changeQuantity, removeDish} from '../redux/slices/cartSlice';
import {useAppDispatch} from '../redux/store';
import {itemPrice} from '../utils/pricing';
import {CartItem} from '../utils/types';
import AppText from './AppText';
import Card from './Card';
import QuantityPicker from './QuantityPicker';
import VectorIcon from './VectorIcon';

type CartPageCardProps = {item: CartItem; index: number};

export default function CartPageCard({item, index}: CartPageCardProps) {
  const dispatch = useAppDispatch();
  const {product, option, quantity, extras} = item;

  return (
    <Card className="m-2">
      <View className="flex-row">
        <Image
          source={{uri: product.imagePath}}
          className="h-20 w-20 rounded-xl"
        />
        <View className="ml-3 flex-1 justify-between">
          <View className="flex-row justify-between">
            <AppText className="flex-1 text-lg font-semibold" numberOfLines={1}>
              {product.name}
            </AppText>
            <TouchableOpacity
              accessibilityLabel={`Remove ${product.name}`}
              hitSlop={8}
              onPress={() => dispatch(removeDish(index))}>
              <VectorIcon iconName="close" size={18} color="gray" />
            </TouchableOpacity>
          </View>
          {!!extras?.length && <AppText>With {extras.join(', ')}</AppText>}
          <View className="flex-row items-center justify-between">
            <AppText className="font-semibold">
              {product.availableOptions[option]?.name} ₹{itemPrice(item)}
            </AppText>
            <QuantityPicker
              value={quantity}
              onChange={by => dispatch(changeQuantity({index, by}))}
            />
          </View>
        </View>
      </View>
    </Card>
  );
}
