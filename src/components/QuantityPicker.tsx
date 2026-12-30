import React from 'react';
import {TouchableOpacity, View} from 'react-native';
import AppText from './AppText';
import VectorIcon from './VectorIcon';

type QuantityPickerProps = {value: number; onChange: (by: number) => void};

export default function QuantityPicker({value, onChange}: QuantityPickerProps) {
  const button = (iconName: 'minus' | 'plus', by: number, label: string) => (
    <TouchableOpacity
      accessibilityLabel={label}
      hitSlop={8}
      disabled={value + by < 1}
      onPress={() => onChange(by)}
      className={`h-7 w-7 items-center justify-center rounded-full bg-green-500 ${
        value + by < 1 ? 'opacity-30' : ''
      }`}>
      <VectorIcon iconName={iconName} color="white" size={12} />
    </TouchableOpacity>
  );
  return (
    <View className="flex-row items-center">
      {button('minus', -1, 'One less')}
      <AppText className="w-10 text-center text-xl font-bold">{value}</AppText>
      {button('plus', 1, 'One more')}
    </View>
  );
}
