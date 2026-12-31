import React from 'react';
import {TouchableOpacity} from 'react-native';
import AppText from '../AppText';
import VectorIcon from '../VectorIcon';

type RadioRowProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  multiple?: boolean; // a tick box, for when more than one can be chosen
};

export default function RadioRow({
  label,
  selected,
  onPress,
  multiple,
}: RadioRowProps) {
  const [on, off] = multiple
    ? ['check-box', 'check-box-outline-blank']
    : ['radio-button-checked', 'radio-button-unchecked'];
  return (
    <TouchableOpacity
      accessibilityRole={multiple ? 'checkbox' : 'radio'}
      accessibilityState={multiple ? {checked: selected} : {selected}}
      onPress={onPress}
      className="flex-row items-center py-2">
      <VectorIcon
        iconPack="MaterialIcons"
        iconName={selected ? on : off}
        size={22}
        color={selected ? '#16a34a' : 'gray'}
      />
      <AppText className="ml-2 flex-1 font-semibold">{label}</AppText>
    </TouchableOpacity>
  );
}
