import React, {useEffect, useState} from 'react';
import {ScrollView, View} from 'react-native';
import {errorMessage} from '../services/api';
import {fetchOrderTimes} from '../services/operations/dishOperations';
import {dayLabel, formatTime} from '../utils/utilityFunctions';
import AppText from './AppText';
import Chip from './Chip';
import Message from './Message';

type TimePickerProps = {
  kitchenId: string;
  value?: string;
  onChange: (time: string) => void;
};

/** A day and a time from those the kitchen offers. Starts with the first one. */
export default function TimePicker({
  kitchenId,
  value,
  onChange,
}: TimePickerProps) {
  const [times, setTimes] = useState<string[]>();
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setError(undefined);
    fetchOrderTimes(kitchenId)
      .then(({data}) => {
        if (current) {
          setTimes(data);
          if (data[0]) {
            onChange(data[0]);
          }
        }
      })
      .catch(reason => current && setError(errorMessage(reason)));
    return () => {
      current = false;
    };
  }, [kitchenId, onChange, attempt]);

  if (!times?.length) {
    return (
      <Message
        loading={!times && !error}
        text={error ?? (times && 'No times are free in the next days')}
        action={error && 'Try again'}
        onAction={() => setAttempt(count => count + 1)}
      />
    );
  }
  const days = [...new Set(times.map(dayLabel))];
  const day = value ? dayLabel(value) : days[0];
  const inDay = (label: string) => times.filter(it => dayLabel(it) === label);
  return (
    <View className="mb-2">
      <View className="my-2 flex-row">
        {days.map(label => (
          <Chip
            key={label}
            label={label}
            selected={label === day}
            onPress={() => onChange(inDay(label)[0])}
          />
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {inDay(day).map(time => (
          <Chip
            key={time}
            label={formatTime(time)}
            selected={time === value}
            onPress={() => onChange(time)}
          />
        ))}
      </ScrollView>
      <AppText className="mt-1">
        The kitchen makes your food for this time.
      </AppText>
    </View>
  );
}
