import React from 'react';
import {StyleSheet, Switch, View} from 'react-native';
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItem,
} from '@react-navigation/drawer';
import {logout, setIsDarkMode} from '../redux/slices/customerSlice';
import {useAppDispatch, useAppSelector} from '../redux/store';
import AppText from './AppText';
import ButtonMy from './elements/ButtonMy';
import VectorIcon from './VectorIcon';

export default function CustomDrawer({
  navigation,
  ...props
}: DrawerContentComponentProps) {
  const dispatch = useAppDispatch();
  const {isDarkMode, userData} = useAppSelector(state => state.userReducer);

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.content}>
      <View>
        <View className="flex-row items-center p-4">
          <VectorIcon iconName="user-circle" color="gray" size={28} />
          <AppText className="ml-2 flex-1 text-lg font-bold">
            {userData?.name}
          </AppText>
        </View>
        <DrawerItem
          label="My profile"
          onPress={() => navigation.navigate('Profile')}
        />
        <DrawerItem
          label="My addresses"
          onPress={() => navigation.navigate('AddressList')}
        />
        <View className="flex-row items-center justify-between px-4 py-2">
          <AppText>Dark theme</AppText>
          <Switch
            value={isDarkMode}
            onValueChange={value => {
              dispatch(setIsDarkMode(value));
            }}
          />
        </View>
      </View>
      <View className="p-4">
        <ButtonMy textButton="Logout" onPress={() => dispatch(logout())} />
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  content: {flex: 1, justifyContent: 'space-between'},
});
