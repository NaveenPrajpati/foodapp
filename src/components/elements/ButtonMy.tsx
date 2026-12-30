import React from 'react';
import {ActivityIndicator, Text, TouchableOpacity} from 'react-native';

type ButtonProps = {
  onPress: () => void;
  textButton: string;
  loading?: boolean;
  disabled?: boolean;
};

export default function ButtonMy({
  onPress,
  textButton,
  loading,
  disabled,
}: ButtonProps) {
  const inactive = loading || disabled;
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={onPress}
      disabled={inactive}
      className={`my-2 rounded-3xl bg-black px-6 py-2 dark:bg-green-600 ${
        inactive ? 'opacity-50' : ''
      }`}>
      {loading ? (
        <ActivityIndicator color="white" />
      ) : (
        <Text className="text-center text-lg font-semibold text-white">
          {textButton}
        </Text>
      )}
    </TouchableOpacity>
  );
}
