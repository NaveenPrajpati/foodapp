import React from 'react';
import {FlatList, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import CartPageCard from '../components/CartPageCard';
import ButtonMy from '../components/elements/ButtonMy';
import Message from '../components/Message';
import PriceSummery from '../components/PriceSummery';
import {useQuote} from '../hooks/useQuote';
import {useAppSelector} from '../redux/store';
import {itemKey} from '../utils/menu';

export default function CartPage() {
  const {dishes} = useAppSelector(state => state.cartReducer);
  const navigation = useNavigation();
  const {quote, error, retry} = useQuote(dishes, 'cod');

  if (!dishes.length) {
    return <Message text="Your cart is empty" />;
  }
  return (
    <View className="flex-1 bg-white p-3 dark:bg-neutral-900">
      <FlatList
        data={dishes}
        keyExtractor={itemKey}
        renderItem={({item, index}) => (
          <CartPageCard item={item} index={index} />
        )}
      />
      <PriceSummery quote={quote} error={error} onRetry={retry} />
      <ButtonMy
        textButton="Checkout"
        // A problem with the address can be solved on the next screen.
        disabled={!quote && !error}
        onPress={() => navigation.navigate('CheckoutPage')}
      />
    </View>
  );
}
