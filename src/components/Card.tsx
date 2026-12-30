import React from 'react';
import {View, ViewProps} from 'react-native';

export default function Card({children, ...props}: ViewProps) {
  return (
    <View {...props}>
      <View
        className="rounded-2xl bg-white p-3 dark:bg-neutral-800"
        // eslint-disable-next-line react-native/no-inline-styles
        style={{elevation: 1}}>
        {children}
      </View>
    </View>
  );
}
