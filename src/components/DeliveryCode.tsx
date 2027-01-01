import React from 'react';
import {View} from 'react-native';
import {Order} from '../utils/types';
import AppText from './AppText';

/** What the customer tells the agent at the door. */
export default function DeliveryCode({order}: {order: Order}) {
  const {deliveryCode, deliveryDetails, status} = order;
  // A kitchen that sends its own driver does not ask for it.
  const isComing = status === 'shipped' || status === 'On my way';
  if (!deliveryCode || !deliveryDetails?.deliveryMan || !isComing) {
    return null;
  }
  return (
    <View className="my-2 rounded-xl bg-green-100 p-3 dark:bg-green-900">
      <AppText>
        Your delivery code is{' '}
        <AppText className="text-xl font-bold">{deliveryCode}</AppText>
      </AppText>
      <AppText>Tell it to the agent when you have your food.</AppText>
    </View>
  );
}
