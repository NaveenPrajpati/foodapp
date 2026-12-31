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
import {itemKey} from '../../utils/menu';
import {itemPrice, optionPrice} from '../../utils/pricing';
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
  const [first] = useState(() =>
    dishes.find(it => it.product._id === item._id),
  );
  const [option, setOption] = useState(first?.option ?? 0);
  const [extras, setExtras] = useState(first?.extras ?? []);
  const [quantity, setQuantity] = useState(first?.quantity ?? 1);

  const choice = {product: item, option, extras};
  const findInCart = (wanted: typeof choice) =>
    dishes.find(it => itemKey(it) === itemKey(wanted));

  const chooseOption = (index: number) => {
    setOption(index);
    setQuantity(findInCart({...choice, option: index})?.quantity ?? 1);
  };

  const toggleExtra = (name: string) => {
    const names = extras.includes(name)
      ? extras.filter(it => it !== name)
      : [...extras, name];
    setExtras(names);
    setQuantity(findInCart({...choice, extras: names})?.quantity ?? quantity);
  };

  const save = () => {
    dispatch(setDish({...choice, quantity}));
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
            {!!item.extras?.length && (
              <AppText className="mt-3 text-lg font-medium">Add extras</AppText>
            )}
            {item.extras?.map(({name, price}) => (
              <RadioRow
                key={name}
                multiple
                label={price ? `${name}  +₹${price}` : name}
                selected={extras.includes(name)}
                onPress={() => toggleExtra(name)}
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
            ₹{itemPrice(choice) * quantity}
          </Text>
          <ButtonMy
            textButton={findInCart(choice) ? 'Update cart' : 'Add to cart'}
            onPress={handleAdd}
          />
        </View>
      </View>
    </Modal>
  );
}
