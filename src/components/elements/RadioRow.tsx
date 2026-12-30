import React from 'react';
import {TouchableOpacity} from 'react-native';
import AppText from '../AppText';
import VectorIcon from '../VectorIcon';

type RadioRowProps = {label: string; selected: boolean; onPress: () => void};

export default function RadioRow({label, selected, onPress}: RadioRowProps) {
  return (
    <TouchableOpacity
      accessibilityRole="radio"
      accessibilityState={{selected}}
      onPress={onPress}
      className="flex-row items-center py-2">
      <VectorIcon
        iconPack="MaterialIcons"
        iconName={selected ? 'radio-button-checked' : 'radio-button-unchecked'}
        size={22}
        color={selected ? '#16a34a' : 'gray'}
      />
      <AppText className="ml-2 flex-1 font-semibold">{label}</AppText>
    </TouchableOpacity>
  );
}
