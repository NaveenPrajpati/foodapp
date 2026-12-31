import React from 'react';
import {FlatList, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import AppText from '../components/AppText';
import CartPageCard from '../components/CartPageCard';
import ButtonMy from '../components/elements/ButtonMy';
import Message from '../components/Message';
import PriceSummery from '../components/PriceSummery';
import {useQuote} from '../hooks/useQuote';
import {useAppSelector} from '../redux/store';
import {itemKey} from '../utils/menu';
import {itemPrice} from '../utils/pricing';
import {CartItem} from '../utils/types';

type TotalProps = {dishes: CartItem[]};

function Total({dishes}: TotalProps) {
  const navigation = useNavigation();
  const {quote, error, retry} = useQuote(dishes, 'cod');
  return (
    <>
      <PriceSummery quote={quote} error={error} onRetry={retry} />
      <ButtonMy
        textButton="Checkout"
        // A problem with the address can be solved on the next screen.
        disabled={!quote && !error}
        onPress={() => navigation.navigate('CheckoutPage')}
      />
    </>
  );
}

/** The delivery fee depends on an address, which needs an account. */
function GuestTotal({dishes}: TotalProps) {
  const navigation = useNavigation();
  const total = dishes.reduce(
    (sum, item) => sum + itemPrice(item) * item.quantity,
    0,
  );
  return (
    <>
      <AppText className="p-2 font-bold">Food ₹{total}, plus delivery</AppText>
      <ButtonMy
        textButton="Log in to order"
        onPress={() => navigation.navigate('Login')}
      />
    </>
  );
}

export default function CartPage() {
  const {dishes} = useAppSelector(state => state.cartReducer);
  const {isLogin} = useAppSelector(state => state.userReducer);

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
      {isLogin ? <Total dishes={dishes} /> : <GuestTotal dishes={dishes} />}
    </View>
  );
}
