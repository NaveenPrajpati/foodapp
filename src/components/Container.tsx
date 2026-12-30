import React from 'react';
import {ScrollView, ScrollViewProps} from 'react-native';

export default function Container(props: ScrollViewProps) {
  return (
    <ScrollView
      className="flex-1 bg-white p-2 dark:bg-neutral-900"
      keyboardShouldPersistTaps="handled"
      {...props}
    />
  );
}
