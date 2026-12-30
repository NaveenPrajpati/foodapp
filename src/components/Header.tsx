import React from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import {DrawerActions, useNavigation} from '@react-navigation/native';
import {useAppSelector} from '../redux/store';
import VectorIcon from './VectorIcon';

export default function Header() {
  const {dishes} = useAppSelector(state => state.cartReducer);
  const {userData} = useAppSelector(state => state.userReducer);
  const navigation = useNavigation();
  const count = dishes.reduce((total, item) => total + item.quantity, 0);

  return (
    <View className="flex-row items-center justify-between p-1">
      <TouchableOpacity
        accessibilityLabel="Open menu"
        onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}>
        <VectorIcon iconName="menu" iconPack="Entypo" size={30} color="gray" />
      </TouchableOpacity>
      <Text className="text-lg font-semibold text-gray-500">
        {userData?.name}
      </Text>
      <TouchableOpacity
        accessibilityLabel={`Cart, ${count} items`}
        className="p-2"
        onPress={() => navigation.navigate('CartPage')}>
        <VectorIcon
          iconPack="Entypo"
          iconName="shopping-cart"
          size={24}
          color="gray"
        />
        {count > 0 && (
          <View className="absolute right-0 top-0 h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1">
            <Text className="text-xs font-semibold text-white">{count}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}
