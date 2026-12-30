import React, {useState} from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {setDish} from '../../redux/slices/cartSlice';
import {useAppDispatch, useAppSelector} from '../../redux/store';
import {optionPrice} from '../../utils/pricing';
import {showToast} from '../../utils/toast';
import {Dish} from '../../utils/types';
import AppText from '../AppText';
import ButtonMy from '../elements/ButtonMy';
import RadioRow from '../elements/RadioRow';
import QuantityPicker from '../QuantityPicker';
import VectorIcon from '../VectorIcon';

type SelectDishModalProps = {item: Dish; onClose: () => void};

export default function SelectDishModal({item, onClose}: SelectDishModalProps) {
  const {dishes} = useAppSelector(state => state.cartReducer);
  const dispatch = useAppDispatch();
  const {top, bottom} = useSafeAreaInsets();
  const inCart = (option: number) =>
    dishes.find(it => it.product._id === item._id && it.option === option);

  const [option, setOption] = useState(
    () => dishes.find(it => it.product._id === item._id)?.option ?? 0,
  );
  const [quantity, setQuantity] = useState(inCart(option)?.quantity ?? 1);

  const chooseOption = (index: number) => {
    setOption(index);
    setQuantity(inCart(index)?.quantity ?? 1);
  };

  const save = () => {
    dispatch(setDish({product: item, quantity, option}));
    showToast('info', 'Cart updated');
    onClose();
  };

  const handleAdd = () => {
    if (dishes.some(it => it.product.kitchen !== item.kitchen)) {
      Alert.alert(
        'Start a new cart?',
        'Your cart has dishes from another kitchen. They will be removed.',
        [
          {text: 'Keep my cart', style: 'cancel'},
          {text: 'Start new cart', onPress: save},
        ],
      );
    } else {
      save();
    }
  };

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-white dark:bg-neutral-900">
        <ScrollView className="flex-1">
          <Image source={{uri: item.imagePath}} className="h-72 w-full" />
          <View className="p-4">
            <View className="flex-row items-center justify-between">
              <AppText className="flex-1 text-xl font-bold capitalize">
                {item.name}
              </AppText>
              <QuantityPicker
                value={quantity}
                onChange={by => setQuantity(value => Math.max(1, value + by))}
              />
            </View>
            {!!item.discount && (
              <Text className="font-semibold text-green-600">
                {item.discount}% off
              </Text>
            )}
            <AppText className="my-2">{item.description}</AppText>
            <AppText className="text-lg font-medium">Choose a size</AppText>
            {item.availableOptions.map((it, index) => (
              <RadioRow
                key={it.name + index}
                label={`${it.name}  ₹${optionPrice(item, index)}`}
                selected={option === index}
                onPress={() => chooseOption(index)}
              />
            ))}
          </View>
        </ScrollView>
        <Pressable
          accessibilityLabel="Close"
          hitSlop={12}
          style={{top: top + 12}}
          className="absolute right-3 h-9 w-9 items-center justify-center rounded-full bg-white"
          onPress={onClose}>
          <VectorIcon iconName="close" size={22} color="red" />
        </Pressable>
        <View
          className="flex-row items-center justify-between bg-black px-5 pt-1"
          style={{paddingBottom: bottom + 4}}>
          <Text className="text-xl font-semibold text-white">
            ₹{optionPrice(item, option) * quantity}
          </Text>
          <ButtonMy
            textButton={inCart(option) ? 'Update cart' : 'Add to cart'}
            onPress={handleAdd}
          />
        </View>
      </View>
    </Modal>
  );
}
