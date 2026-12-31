import React, {useEffect, useState} from 'react';
import {Text, TextInput, TouchableOpacity, View} from 'react-native';
import {fetchCoupons} from '../services/operations/orderOperations';
import {Coupon} from '../utils/types';
import AppText from './AppText';
import ButtonMy from './elements/ButtonMy';

const describe = ({type, value, maxDiscount, minOrder}: Coupon) =>
  [
    type === 'percent' ? `${value}% off` : `₹${value} off`,
    maxDiscount && `up to ₹${maxDiscount}`,
    minOrder && `on orders from ₹${minOrder}`,
  ]
    .filter(Boolean)
    .join(' ');

type CouponPickerProps = {
  code: string; // the one in use, or ''
  error?: string;
  onChange: (code: string) => void;
};

export default function CouponPicker({
  code,
  error,
  onChange,
}: CouponPickerProps) {
  const [text, setText] = useState('');
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
    let current = true;
    fetchCoupons()
      .then(({data}) => current && setCoupons(data))
      .catch(() => {}); // a code can still be typed
    return () => {
      current = false;
    };
  }, []);

  const typed = text.trim().toUpperCase();
  if (code) {
    return (
      <View className="my-2">
        <View className="flex-row items-center justify-between">
          <AppText className="font-semibold">Coupon {code}</AppText>
          <TouchableOpacity
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => onChange('')}>
            <Text className="font-semibold text-red-500">Remove coupon</Text>
          </TouchableOpacity>
        </View>
        {error && <Text className="text-red-500">{error}</Text>}
      </View>
    );
  }
  return (
    <View className="my-2">
      <View className="flex-row items-center">
        <TextInput
          placeholder="Coupon code"
          placeholderTextColor="gray"
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={20}
          value={text}
          onChangeText={setText}
          className="mr-2 flex-1 rounded-xl bg-slate-100 p-3 text-black dark:bg-neutral-700 dark:text-white"
        />
        <ButtonMy
          textButton="Apply"
          disabled={!typed}
          onPress={() => onChange(typed)}
        />
      </View>
      {coupons.map(coupon => (
        <TouchableOpacity
          key={coupon.code}
          accessibilityRole="button"
          accessibilityLabel={`Use coupon ${coupon.code}`}
          onPress={() => onChange(coupon.code)}
          className="mt-1 rounded-xl border border-dashed border-green-600 p-2">
          <AppText className="font-semibold">{coupon.code}</AppText>
          <AppText>{describe(coupon)}</AppText>
        </TouchableOpacity>
      ))}
    </View>
  );
}
