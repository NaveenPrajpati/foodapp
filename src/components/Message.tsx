import React from 'react';
import {ActivityIndicator, View} from 'react-native';
import AppText from './AppText';
import ButtonMy from './elements/ButtonMy';

type MessageProps = {
  text?: string;
  loading?: boolean;
  action?: string;
  onAction?: () => void;
};

/** Centered text for screens that are loading, empty or failed. */
export default function Message({
  text,
  loading,
  action,
  onAction,
}: MessageProps) {
  return (
    <View className="items-center justify-center p-10">
      {loading && <ActivityIndicator size="large" color="#4ade80" />}
      {text && <AppText className="mt-2 text-center text-lg">{text}</AppText>}
      {action && onAction && (
        <ButtonMy textButton={action} onPress={onAction} />
      )}
    </View>
  );
}
