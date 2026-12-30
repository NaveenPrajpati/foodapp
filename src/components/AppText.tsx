import React from 'react';
import {Text, TextProps} from 'react-native';

/** Text that stays readable in both themes. */
export default function AppText(props: TextProps) {
  return <Text className="text-black dark:text-white" {...props} />;
}
