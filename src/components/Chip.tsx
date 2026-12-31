import React from 'react';
import {Text, TouchableOpacity} from 'react-native';

type ChipProps = {label: string; selected: boolean; onPress: () => void};

export default function Chip({label, selected, onPress}: ChipProps) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{selected}}
      onPress={onPress}
      className={`mr-2 rounded-full border px-3 py-1 ${
        selected ? 'border-green-600 bg-green-600' : 'border-gray-300'
      }`}>
      <Text className={selected ? 'text-white' : 'text-gray-500'}>{label}</Text>
    </TouchableOpacity>
  );
}
