import React from 'react';
import {Text, TextInput, TextInputProps, View} from 'react-native';
import VectorIcon, {IconSet} from '../VectorIcon';

type InputProps = TextInputProps & {
  label?: string;
  iconName?: string;
  iconPack?: IconSet;
  error?: string | false;
};

export default function InputTag({
  label,
  iconPack = 'FontAwesome',
  iconName = 'user',
  error,
  ...inputProps
}: InputProps) {
  return (
    <View className="mt-4 w-full">
      {label && <Text className="font-semibold text-gray-500">{label}</Text>}
      <View className="flex-row items-center rounded-2xl bg-slate-100 p-2 dark:bg-neutral-700">
        <View className="h-8 w-8 items-center justify-center rounded-full bg-white">
          <VectorIcon
            iconName={iconName}
            iconPack={iconPack}
            size={18}
            color="black"
          />
        </View>
        <TextInput
          className="ml-1 flex-1 p-1 text-lg text-black dark:text-white"
          placeholderTextColor="gray"
          {...inputProps}
        />
      </View>
      {error && <Text className="text-red-500">{error}</Text>}
    </View>
  );
}
