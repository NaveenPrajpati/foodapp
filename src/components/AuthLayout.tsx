import React, {PropsWithChildren} from 'react';
import {ScrollView, Text, View} from 'react-native';

type AuthLayoutProps = PropsWithChildren<{title: string; subtitle: string}>;

export default function AuthLayout({
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  return (
    <ScrollView
      className="flex-1 bg-white dark:bg-neutral-900"
      keyboardShouldPersistTaps="handled">
      <View className="w-full rounded-b-[50px] bg-black p-10">
        <Text className="mb-1 text-3xl font-bold text-white">{title}</Text>
        <Text className="text-lg font-medium text-white">{subtitle}</Text>
      </View>
      <View className="p-10">{children}</View>
    </ScrollView>
  );
}
