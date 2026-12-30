import React from 'react';
import {GestureResponderEvent, StyleProp, TextStyle} from 'react-native';
import {Entypo} from '@react-native-vector-icons/entypo/static';
import {Feather} from '@react-native-vector-icons/feather/static';
import {FontAwesome} from '@react-native-vector-icons/fontawesome/static';
import {MaterialIcons} from '@react-native-vector-icons/material-icons/static';

const iconSets = {
  Entypo,
  Feather,
  FontAwesome,
  MaterialIcons,
};

export type IconSet = keyof typeof iconSets;

type VectorIconProps = {
  iconName: string;
  iconPack?: IconSet;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
  onPress?: (event: GestureResponderEvent) => void;
};

export default function VectorIcon({
  iconName,
  iconPack = 'FontAwesome',
  ...props
}: VectorIconProps) {
  // Each set only accepts its own names, which cannot be checked here.
  const Icon = iconSets[iconPack] as React.ComponentType<any>;
  return <Icon name={iconName} {...props} />;
}
