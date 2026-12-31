import React, {useCallback, useEffect, useState} from 'react';
import {Text, View} from 'react-native';
import {errorMessage} from '../services/api';
import {fetchReviews} from '../services/operations/dishOperations';
import {Review} from '../utils/types';
import {formatDate} from '../utils/utilityFunctions';
import AppText from './AppText';
import Card from './Card';
import ButtonMy from './elements/ButtonMy';
import Message from './Message';

/** What customers said about a kitchen, newest first. */
export default function Reviews({kitchenId}: {kitchenId: string}) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const loadPage = useCallback(
    async (next: number) => {
      setLoading(true);
      setError(undefined);
      try {
        const {data} = await fetchReviews(kitchenId, next);
        setReviews(old =>
          next === 1 ? data.reviews : [...old, ...data.reviews],
        );
        setHasMore(data.hasMore);
        setPage(next);
      } catch (reason) {
        setError(errorMessage(reason));
      }
      setLoading(false);
    },
    [kitchenId],
  );

  useEffect(() => {
    loadPage(1);
  }, [loadPage]);

  if (!reviews.length) {
    return (
      <Message
        loading={loading}
        text={error ?? (loading ? undefined : 'No reviews yet')}
        action={error && 'Try again'}
        onAction={() => loadPage(1)}
      />
    );
  }
  return (
    <View>
      {reviews.map(item => (
        <Card key={item._id} className="m-1">
          <View className="flex-row justify-between">
            <AppText className="font-semibold">{item.name}</AppText>
            <Text className="text-yellow-600">★ {item.rating}/5</Text>
          </View>
          {item.review ? <AppText>{item.review}</AppText> : null}
          <Text className="text-xs text-gray-500">
            {[item.dishes.join(', '), item.date && formatDate(item.date)]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </Card>
      ))}
      {error && <AppText className="text-center">{error}</AppText>}
      {hasMore && (
        <ButtonMy
          textButton="More reviews"
          loading={loading}
          onPress={() => loadPage(page + 1)}
        />
      )}
    </View>
  );
}
