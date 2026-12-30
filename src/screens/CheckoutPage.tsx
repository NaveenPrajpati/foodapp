import React, {useState} from 'react';
import {Image, TextInput, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Asset, launchImageLibrary} from 'react-native-image-picker';
import RazorpayCheckout from 'react-native-razorpay';
import AppText from '../components/AppText';
import Container from '../components/Container';
import ButtonMy from '../components/elements/ButtonMy';
import RadioRow from '../components/elements/RadioRow';
import Message from '../components/Message';
import PriceSummery from '../components/PriceSummery';
import {RAZORPAY_KEY} from '../config';
import {useQuote} from '../hooks/useQuote';
import {StackParams} from '../navigation';
import {emptyCart} from '../redux/slices/cartSlice';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {orderItems, placeOrder} from '../services/operations/orderOperations';
import {paymentOptions} from '../utils/constants';
import {showToast} from '../utils/toast';
import {saveQrImage} from '../utils/utilityFunctions';

export default function CheckoutPage() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<StackParams>>();
  const {dishes} = useAppSelector(state => state.cartReducer);
  const {userData} = useAppSelector(state => state.userReducer);
  const {placing} = useAppSelector(state => state.orders);

  const [payment, setPayment] = useState(paymentOptions[0]);
  const [addressIndex, setAddressIndex] = useState(0);
  const [note, setNote] = useState('');
  const [receipt, setReceipt] = useState<Asset>();
  // Kept if saving the order fails after paying, so trying again does not
  // charge a second time.
  const [paymentId, setPaymentId] = useState('');

  const {quote, error, retry} = useQuote(dishes, payment.method);
  const addresses = userData?.address ?? [];
  const isPickup = payment.id === 'cop';

  const pickReceipt = async () => {
    const {assets} = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.7,
      maxWidth: 1600,
      maxHeight: 1600,
    });
    if (assets?.[0]) {
      setReceipt(assets[0]);
    }
  };

  const payOnline = async (amount: number) => {
    try {
      const result = await RazorpayCheckout.open({
        key: RAZORPAY_KEY,
        name: 'Food App',
        description: 'Food order',
        currency: 'INR',
        amount: Math.round(amount * 100), // in paise
        prefill: {
          name: userData?.name,
          contact: userData?.phone,
          email: userData?.email,
        },
        theme: {color: '#16a34a'},
      });
      setPaymentId(result.razorpay_payment_id);
      return result.razorpay_payment_id;
    } catch {
      showToast('error', 'Payment was not completed');
      return undefined;
    }
  };

  const handleCheckout = async () => {
    if (!quote) {
      return;
    }
    if (!isPickup && !addresses[addressIndex]) {
      showToast('info', 'Add a delivery address first');
      return;
    }
    if (payment.id === 'receipt' && !receipt) {
      showToast('info', 'Upload your payment receipt first');
      return;
    }
    let paid: string | undefined;
    if (payment.id === 'online') {
      paid = paymentId || (await payOnline(quote.totalPrice));
      if (!paid) {
        return;
      }
    }

    const form = new FormData();
    form.append(
      'orderData',
      JSON.stringify({
        dishes: orderItems(dishes),
        shippingAddress: addressIndex,
        paymentMethod: payment.method,
        totalPrice: quote.totalPrice,
        paymentId: paid,
        orderNotes: note.trim(),
      }),
    );
    if (payment.id === 'receipt' && receipt) {
      form.append('imageData', {
        uri: receipt.uri,
        type: receipt.type ?? 'image/jpeg',
        name: receipt.fileName ?? 'receipt.jpg',
      });
    }

    const result = await dispatch(placeOrder(form));
    if (placeOrder.fulfilled.match(result)) {
      navigation.popTo('RootStack', {
        screen: 'Home',
        params: {screen: 'MyOrders'},
      });
      dispatch(emptyCart());
    } else {
      retry(); // the price or the menu may have changed
    }
  };

  if (!dishes.length) {
    return <Message text="Your cart is empty" />;
  }
  return (
    <Container>
      {!isPickup && (
        <View className="mb-4">
          <AppText className="text-lg font-semibold">Deliver to</AppText>
          {addresses.map((item, index) => (
            <RadioRow
              key={item._id}
              label={item.address}
              selected={index === addressIndex}
              onPress={() => setAddressIndex(index)}
            />
          ))}
          <ButtonMy
            textButton="Add address"
            onPress={() => navigation.navigate('AddressList')}
          />
        </View>
      )}

      <AppText className="text-lg font-semibold">Payment</AppText>
      {paymentOptions.map(item => (
        <RadioRow
          key={item.id}
          label={item.label}
          selected={item.id === payment.id}
          onPress={() => setPayment(item)}
        />
      ))}

      {payment.id === 'receipt' && (
        <View className="my-3 items-center">
          <Image
            source={
              receipt?.uri
                ? {uri: receipt.uri}
                : require('../assets/images/qr.png')
            }
            resizeMode="contain"
            className="h-52 w-52"
          />
          <View className="flex-row">
            <ButtonMy textButton="Save QR code" onPress={saveQrImage} />
            <View className="w-2" />
            <ButtonMy
              textButton={receipt ? 'Change receipt' : 'Upload receipt'}
              onPress={pickReceipt}
            />
          </View>
        </View>
      )}

      <TextInput
        placeholder="Any note for the kitchen"
        placeholderTextColor="gray"
        maxLength={500}
        multiline
        value={note}
        onChangeText={setNote}
        className="my-2 rounded-xl bg-slate-100 p-3 text-black dark:bg-neutral-700 dark:text-white"
      />
      <PriceSummery quote={quote} error={error} onRetry={retry} />
      <ButtonMy
        textButton={quote ? `Place order  ₹${quote.totalPrice}` : 'Place order'}
        disabled={!quote}
        loading={placing}
        onPress={handleCheckout}
      />
    </Container>
  );
}
