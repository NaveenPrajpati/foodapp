import React from 'react';
import {View} from 'react-native';
import {Quote} from '../utils/types';
import AppText from './AppText';
import Message from './Message';

type PriceSummeryProps = {quote?: Quote; error?: string; onRetry: () => void};

export default function PriceSummery({
  quote,
  error,
  onRetry,
}: PriceSummeryProps) {
  if (!quote) {
    return (
      <Message
        loading={!error}
        text={error}
        action={error && 'Try again'}
        onAction={onRetry}
      />
    );
  }
  const row = (name: string, price: number) => (
    <View className="flex-row justify-between border-b border-gray-200 p-2">
      <AppText className="font-bold">{name}</AppText>
      <AppText className="font-bold">
        {price < 0 ? '−' : ''}₹{Math.abs(price)}
      </AppText>
    </View>
  );
  return (
    <View className="my-2">
      {row('Subtotal', quote.itemsPrice)}
      {row('Delivery', quote.deliveryFee)}
      {!!quote.tip && row('Tip', quote.tip)}
      {!!quote.discount && row('Coupon', -quote.discount)}
      {row('Total', quote.totalPrice)}
    </View>
  );
}
