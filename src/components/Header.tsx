import React from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import {DrawerActions, useNavigation} from '@react-navigation/native';
import {useAppSelector} from '../redux/store';
import CartButton from './CartButton';
import VectorIcon from './VectorIcon';

export default function Header() {
  const {userData} = useAppSelector(state => state.userReducer);
  const navigation = useNavigation();

  return (
    <View className="flex-row items-center justify-between p-1">
      <TouchableOpacity
        accessibilityLabel="Open menu"
        onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}>
        <VectorIcon iconName="menu" iconPack="Entypo" size={30} color="gray" />
      </TouchableOpacity>
      {userData ? (
        <Text className="text-lg font-semibold text-gray-500">
          {userData.name}
        </Text>
      ) : (
        <TouchableOpacity
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => navigation.navigate('Login')}>
          <Text className="text-lg font-semibold text-green-600">Log in</Text>
        </TouchableOpacity>
      )}
      <CartButton />
    </View>
  );
}
