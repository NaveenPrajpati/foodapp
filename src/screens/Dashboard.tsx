import React, {useCallback, useMemo, useState} from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import AppText from '../components/AppText';
import Card from '../components/Card';
import Container from '../components/Container';
import Header from '../components/Header';
import Message from '../components/Message';
import SelectDishModal from '../components/modals/SelectDishModal';
import VectorIcon from '../components/VectorIcon';
import {useDeliveryAddress} from '../hooks/useDeliveryAddress';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {fetchKitchens} from '../services/operations/dishOperations';
import {filterDishes} from '../utils/menu';
import {optionPrice} from '../utils/pricing';
import {Dish} from '../utils/types';
import {formatTime, toCoordinates} from '../utils/utilityFunctions';

const DishCard = ({
  dish,
  disabled,
  onPress,
  className,
}: {
  dish: Dish;
  disabled: boolean;
  onPress: () => void;
  className: string;
}) => {
  const price = optionPrice(dish, 0);
  const fullPrice = dish.availableOptions[0]?.price ?? dish.price ?? 0;
  return (
    <Card className={className}>
      <TouchableOpacity disabled={disabled} onPress={onPress}>
        <Image
          source={{uri: dish.imagePath}}
          className="h-28 w-full rounded-xl"
        />
        <AppText className="mt-1 font-semibold" numberOfLines={1}>
          {dish.name}
        </AppText>
        <View className="flex-row justify-between">
          <AppText>
            ₹{price}
            {price < fullPrice && (
              <Text className="text-gray-400 line-through"> ₹{fullPrice}</Text>
            )}
          </AppText>
          <Text className="text-xs text-yellow-600">
            ★ {(dish.ratings?.average ?? 5).toFixed(1)}
          </Text>
        </View>
        <Text className="text-xs text-gray-500">
          {dish.isVeg === false ? 'Non-veg' : 'Veg'}
          {dish.makingTime ? ` · ${dish.makingTime} min` : ''}
        </Text>
      </TouchableOpacity>
    </Card>
  );
};

const Chip = ({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    accessibilityRole="button"
    accessibilityState={{selected}}
    onPress={onPress}
    className={`mr-2 rounded-full border px-3 py-1 ${
      selected ? 'border-green-600 bg-green-600' : 'border-gray-300'
    }`}>
    <Text className={selected ? 'text-white' : 'text-gray-500'}>{label}</Text>
  </TouchableOpacity>
);

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const {allKitchens, status, error} = useAppSelector(state => state.dashboard);
  const [selectedItem, setSelectedItem] = useState<Dish>();
  const [kitchenId, setKitchenId] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  const navigation = useNavigation();
  const {address} = useDeliveryAddress();
  const [lon, lat] = toCoordinates(address?.location?.coordinates) ?? [];

  const load = useCallback(() => {
    dispatch(
      fetchKitchens(
        lat === undefined || lon === undefined ? undefined : {lat, lon},
      ),
    );
  }, [dispatch, lat, lon]);
  useFocusEffect(load);

  const kitchen =
    allKitchens.find(it => it._id === kitchenId) ?? allKitchens[0];
  const isClosed = kitchen?.status !== 'open';
  const menu = useMemo(() => kitchen?.menuItems ?? [], [kitchen]);
  const categories = useMemo(
    () => [...new Set(menu.map(dish => dish.category))],
    [menu],
  );
  const dishes = useMemo(
    () => filterDishes(menu, {search, category, vegOnly}),
    [menu, search, category, vegOnly],
  );
  const isFiltering = Boolean(search.trim() || category || vegOnly);
  const featured = isFiltering
    ? []
    : dishes.filter(dish => dish.tags.includes('featured'));

  const chooseKitchen = (id: string) => {
    setKitchenId(id);
    setCategory('');
  };

  return (
    <>
      <Container
        refreshControl={
          <RefreshControl
            refreshing={status === 'loading' && allKitchens.length > 0}
            onRefresh={load}
          />
        }>
        <Header />
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Change delivery address"
          onPress={() => navigation.navigate('AddressList')}
          className="m-1 flex-row items-center">
          <VectorIcon iconName="map-marker" size={20} color="#16a34a" />
          <AppText className="ml-2 flex-1 font-semibold" numberOfLines={1}>
            {address
              ? `Deliver to ${address.address}`
              : 'Add your address to see kitchens near you'}
          </AppText>
          <VectorIcon
            iconName="keyboard-arrow-down"
            iconPack="MaterialIcons"
            size={22}
            color="gray"
          />
        </TouchableOpacity>
        {!kitchen ? (
          <Message
            loading={status === 'loading' || status === 'idle'}
            text={
              status === 'failed'
                ? (error ?? undefined)
                : status === 'succeeded'
                  ? address
                    ? 'No kitchens deliver to this address yet'
                    : 'No kitchens are available yet'
                  : undefined
            }
            action={status === 'failed' ? 'Try again' : undefined}
            onAction={load}
          />
        ) : (
          <View className="pb-6">
            <View className="m-1 flex-row items-center rounded-xl bg-slate-100 px-3 dark:bg-neutral-700">
              <VectorIcon
                iconName="search"
                iconPack="Feather"
                color="gray"
                size={20}
              />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="What do you want to eat?"
                placeholderTextColor="gray"
                className="ml-2 flex-1 p-2 text-black dark:text-white"
              />
              {search !== '' && (
                <TouchableOpacity
                  accessibilityLabel="Clear search"
                  hitSlop={8}
                  onPress={() => setSearch('')}>
                  <VectorIcon iconName="close" color="gray" size={20} />
                </TouchableOpacity>
              )}
            </View>

            <AppText className="mt-4 text-lg font-semibold">Kitchens</AppText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {allKitchens.map(item => (
                <TouchableOpacity
                  key={item._id}
                  onPress={() => chooseKitchen(item._id)}
                  className="w-24 items-center p-2">
                  <Image
                    source={{uri: item.kitchenImg}}
                    className={`h-14 w-14 rounded-full border-2 bg-gray-200 ${
                      item === kitchen
                        ? 'border-green-500'
                        : 'border-transparent'
                    } ${item.status === 'open' ? '' : 'opacity-40'}`}
                  />
                  <AppText
                    className="mt-1 text-center font-semibold"
                    numberOfLines={2}>
                    {item.kitchenname}
                  </AppText>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text
              className={`my-2 text-lg font-bold ${
                isClosed ? 'text-red-500' : 'text-green-600'
              }`}>
              {kitchen.kitchenname} is {isClosed ? 'closed' : 'open'}
              {isClosed && kitchen.openingTime
                ? `, opens at ${formatTime(kitchen.openingTime)}`
                : ''}
            </Text>
            {kitchen.distanceKm !== undefined && (
              <AppText className="mb-2">
                {kitchen.distanceKm} km away · ₹{kitchen.deliveryFee} delivery
              </AppText>
            )}

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Chip
                label="Veg only"
                selected={vegOnly}
                onPress={() => setVegOnly(value => !value)}
              />
              {categories.map(item => (
                <Chip
                  key={item}
                  label={item}
                  selected={item === category}
                  onPress={() => setCategory(item === category ? '' : item)}
                />
              ))}
            </ScrollView>

            <View className={isClosed ? 'opacity-40' : ''}>
              {featured.length > 0 && (
                <>
                  <AppText className="mt-4 text-lg font-semibold">
                    Featured
                  </AppText>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {featured.map(dish => (
                      <DishCard
                        key={dish._id}
                        dish={dish}
                        disabled={isClosed}
                        onPress={() => setSelectedItem(dish)}
                        className="w-52 p-1"
                      />
                    ))}
                  </ScrollView>
                </>
              )}
              <AppText className="mt-4 text-lg font-semibold">
                {isFiltering ? 'Results' : 'All dishes'}
              </AppText>
              <View className="flex-row flex-wrap">
                {dishes.map(dish => (
                  <DishCard
                    key={dish._id}
                    dish={dish}
                    disabled={isClosed}
                    onPress={() => setSelectedItem(dish)}
                    className="w-1/2 p-1"
                  />
                ))}
              </View>
              {dishes.length === 0 && <Message text="No dishes found" />}
            </View>
          </View>
        )}
      </Container>
      {selectedItem && (
        <SelectDishModal
          item={selectedItem}
          onClose={() => setSelectedItem(undefined)}
        />
      )}
    </>
  );
}
