import React, {useCallback, useState} from 'react';
import {Share, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import AppText from '../components/AppText';
import Container from '../components/Container';
import ButtonMy from '../components/elements/ButtonMy';
import Message from '../components/Message';
import {errorMessage} from '../services/api';
import {fetchReferral} from '../services/operations/helpOperations';
import {Referral} from '../utils/types';

export default function Invite() {
  const [referral, setReferral] = useState<Referral>();
  const [error, setError] = useState<string>();
  const load = useCallback(() => {
    setError(undefined);
    fetchReferral()
      .then(({data}) => setReferral(data))
      .catch(reason => setError(errorMessage(reason)));
  }, []);
  useFocusEffect(load);

  if (!referral?.reward) {
    return (
      <Message
        loading={!referral && !error}
        text={error ?? (referral && 'There are no rewards for invites now')}
        action={error && 'Try again'}
        onAction={load}
      />
    );
  }
  const {code, reward, minOrder, friends, rewards} = referral;
  const share = () =>
    Share.share({
      message: `Sign up with my code ${code} and get ₹${reward} off your first order of ₹${minOrder} or more.`,
    }).catch(() => {});

  return (
    <Container>
      <AppText className="text-lg">
        Your friend gets ₹{reward} off their first order. You get ₹{reward} off
        too, once that order is delivered.
      </AppText>
      <View className="my-6 items-center rounded-2xl border border-dashed border-green-600 p-6">
        <AppText>Your code</AppText>
        <Text
          selectable
          className="text-3xl font-bold tracking-widest text-green-600">
          {code}
        </Text>
      </View>
      <ButtonMy textButton="Share my code" onPress={share} />
      <AppText className="mt-4">Friends who signed up: {friends}</AppText>
      <AppText>Coupons you earned: {rewards}</AppText>
      <AppText className="mt-4">
        For orders with ₹{minOrder} or more of food. Your coupons are offered to
        you at checkout.
      </AppText>
    </Container>
  );
}
