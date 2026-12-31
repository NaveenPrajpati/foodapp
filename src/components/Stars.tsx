import React from 'react';
import {Text} from 'react-native';

type StarsProps = {ratings?: {average?: number; totalReviews?: number}};

/** The average rating, or "New" for something nobody has rated yet. */
export default function Stars({ratings}: StarsProps) {
  const {average = 0, totalReviews = 0} = ratings ?? {};
  return (
    <Text className="text-xs text-yellow-600">
      {totalReviews ? `★ ${average.toFixed(1)} (${totalReviews})` : 'New'}
    </Text>
  );
}
