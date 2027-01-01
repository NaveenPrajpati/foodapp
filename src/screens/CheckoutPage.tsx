import React, {useState} from 'react';
import {Image, TextInput, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Asset, launchImageLibrary} from 'react-native-image-picker';
import AppText from '../components/AppText';
import Chip from '../components/Chip';
import Container from '../components/Container';
import CouponPicker from '../components/CouponPicker';
import ButtonMy from '../components/elements/ButtonMy';
import RadioRow from '../components/elements/RadioRow';
import Message from '../components/Message';
import PriceSummery from '../components/PriceSummery';
import TimePicker from '../components/TimePicker';
import {useConfig} from '../hooks/useConfig';
import {useDeliveryAddress} from '../hooks/useDeliveryAddress';
import {usePayOrder} from '../hooks/usePayOrder';
import {useQuote} from '../hooks/useQuote';
import {StackParams} from '../navigation';
import {emptyCart} from '../redux/slices/cartSlice';
import {setAddressId} from '../redux/slices/customerSlice';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {orderItems, placeOrder} from '../services/operations/orderOperations';
import {paymentOptions, tipOptions} from '../utils/constants';
import {showToast} from '../utils/toast';
import {saveQrImage} from '../utils/utilityFunctions';

export default function CheckoutPage() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<StackParams>>();
  const {dishes} = useAppSelector(state => state.cartReducer);
  const {addresses, address, index: addressIndex} = useDeliveryAddress();
  const payOrder = usePayOrder();

  const canPayOnline = useConfig()?.onlinePayment !== false;
  const [payment, setPayment] = useState(paymentOptions[0]);
  const [note, setNote] = useState('');
  const [receipt, setReceipt] = useState<Asset>();
  const [busy, setBusy] = useState(false);

  const kitchenId = dishes[0]?.product.kitchen;
  const kitchen = useAppSelector(state =>
    state.dashboard.allKitchens.find(it => it._id === kitchenId),
  );
  const [wantsLater, setWantsLater] = useState(
    !!kitchen?.takesLaterOrders && kitchen.status !== 'open',
  );
  const [time, setTime] = useState<string>();
  const scheduledFor = wantsLater ? time : undefined;

  const [couponCode, setCouponCode] = useState('');
  const isPickup = payment.id === 'cop';
  const [chosenTip, setChosenTip] = useState(0);
  const tip = isPickup || !chosenTip ? undefined : chosenTip;
  const {quote, error, retry} = useQuote(dishes, payment.method, {
    couponCode: couponCode || undefined,
    scheduledFor,
    tip,
  });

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

  const handleCheckout = async () => {
    if (!quote) {
      return;
    }
    if (!isPickup && !address) {
      showToast('info', 'Add a delivery address first');
      return;
    }
    if (payment.id === 'receipt' && !receipt) {
      showToast('info', 'Upload your payment receipt first');
      return;
    }

    const form = new FormData();
    form.append(
      'orderData',
      JSON.stringify({
        dishes: orderItems(dishes),
        shippingAddress: addressIndex,
        paymentMethod: payment.method,
        totalPrice: quote.totalPrice,
        couponCode: quote.couponCode, // missing when it does not work
        orderNotes: note.trim(),
        scheduledFor,
        tip,
      }),
    );
    if (payment.id === 'receipt' && receipt) {
      form.append('imageData', {
        uri: receipt.uri,
        type: receipt.type ?? 'image/jpeg',
        name: receipt.fileName ?? 'receipt.jpg',
      });
    }

    setBusy(true);
    const result = await dispatch(placeOrder(form));
    if (placeOrder.fulfilled.match(result)) {
      // An online order is saved before it is paid, so it cannot get lost.
      const {order, payment: details} = result.payload;
      if (details) {
        await payOrder(order._id, details);
      }
      navigation.popTo('RootStack', {
        screen: 'Home',
        params: {screen: 'MyOrders'},
      });
      dispatch(emptyCart());
    } else {
      setBusy(false);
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
              onPress={() => dispatch(setAddressId(item._id))}
            />
          ))}
          <ButtonMy
            textButton="Add address"
            onPress={() => navigation.navigate('AddressList')}
          />
        </View>
      )}

      {kitchen?.takesLaterOrders && (
        <View className="mb-4">
          <AppText className="text-lg font-semibold">When</AppText>
          <RadioRow
            label="As soon as possible"
            selected={!wantsLater}
            onPress={() => setWantsLater(false)}
          />
          <RadioRow
            label="Choose a time"
            selected={wantsLater}
            onPress={() => setWantsLater(true)}
          />
          {wantsLater && (
            <TimePicker
              kitchenId={kitchen._id}
              value={time}
              onChange={setTime}
            />
          )}
        </View>
      )}

      <AppText className="text-lg font-semibold">Payment</AppText>
      {paymentOptions
        .filter(({id}) => id !== 'online' || canPayOnline)
        .map(item => (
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
      <CouponPicker
        code={couponCode}
        error={quote?.couponError}
        onChange={setCouponCode}
      />
      {!isPickup && (
        <View className="my-2">
          <AppText className="font-semibold">
            Tip for the delivery person
          </AppText>
          <View className="mt-1 flex-row">
            {tipOptions.map(amount => (
              <Chip
                key={amount}
                label={amount ? `₹${amount}` : 'No tip'}
                selected={amount === chosenTip}
                onPress={() => setChosenTip(amount)}
              />
            ))}
          </View>
        </View>
      )}
      <PriceSummery quote={quote} error={error} onRetry={retry} />
      {quote?.estimateMinutes && (
        <AppText className="p-2">
          {isPickup ? 'Ready' : 'With you'} in about {quote.estimateMinutes} min
        </AppText>
      )}
      <ButtonMy
        textButton={quote ? `Place order  ₹${quote.totalPrice}` : 'Place order'}
        disabled={!quote || (wantsLater && !time)}
        loading={busy}
        onPress={handleCheckout}
      />
    </Container>
  );
}
