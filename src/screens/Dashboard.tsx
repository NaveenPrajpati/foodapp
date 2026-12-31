import React, {useCallback, useMemo, useState} from 'react';
import {
  RefreshControl,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import AppText from '../components/AppText';
import Chip from '../components/Chip';
import Container from '../components/Container';
import DishCard from '../components/DishCard';
import Header from '../components/Header';
import KitchenCard from '../components/KitchenCard';
import Message from '../components/Message';
import SelectDishModal from '../components/modals/SelectDishModal';
import VectorIcon from '../components/VectorIcon';
import {useDeliveryAddress} from '../hooks/useDeliveryAddress';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {fetchKitchens} from '../services/operations/dishOperations';
import {FoundDish, searchKitchens, takesOrders} from '../utils/menu';
import {Dish, Kitchen} from '../utils/types';
import {toCoordinates} from '../utils/utilityFunctions';

// Enough to choose from, without drawing the menus of a whole city.
const MAX_RESULTS = 60;
const MAX_FEATURED = 10;

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const {allKitchens, status, error} = useAppSelector(state => state.dashboard);
  const [selectedItem, setSelectedItem] = useState<Dish>();
  const [search, setSearch] = useState('');
  const [chosenCategory, setCategory] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  const navigation = useNavigation();
  const {isLogin} = useAppSelector(state => state.userReducer);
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

  const categories = useMemo(
    () => [
      ...new Set(
        allKitchens.flatMap(it => it.menuItems.map(dish => dish.category)),
      ),
    ],
    [allKitchens],
  );
  // Kitchens near another address may not have the category chosen before.
  const category = categories.includes(chosenCategory) ? chosenCategory : '';
  const isFiltering = Boolean(search.trim() || category || vegOnly);
  const {kitchens, dishes} = useMemo(
    () => searchKitchens(allKitchens, {search, category, vegOnly}),
    [allKitchens, search, category, vegOnly],
  );
  const favourites = useAppSelector(
    state => state.userReducer.userData?.favourites,
  );
  const isFavourite = ({_id}: Kitchen) =>
    !isFiltering && !!favourites?.includes(_id);
  const kitchenLists = [
    {title: 'Your favourites', list: kitchens.filter(isFavourite)},
    {title: 'Kitchens', list: kitchens.filter(it => !isFavourite(it))},
  ];
  const featured = dishes
    .filter(
      ({dish, kitchen}) =>
        kitchen.status === 'open' && dish.tags.includes('featured'),
    )
    .slice(0, MAX_FEATURED);

  const dishCard = ({dish, kitchen}: FoundDish, className: string) => (
    <DishCard
      key={dish._id}
      dish={dish}
      kitchenname={kitchen.kitchenname}
      isOpen={kitchen.status === 'open'}
      disabled={!takesOrders(kitchen)}
      onPress={() => setSelectedItem(dish)}
      className={className}
    />
  );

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
          onPress={() =>
            navigation.navigate(isLogin ? 'AddressList' : 'MapPicker')
          }
          className="m-1 flex-row items-center">
          <VectorIcon iconName="map-marker" size={20} color="#16a34a" />
          <AppText className="ml-2 flex-1 font-semibold" numberOfLines={1}>
            {address
              ? `Deliver to ${address.address}`
              : isLogin
                ? 'Add your address to see kitchens near you'
                : 'Choose your location to see kitchens near you'}
          </AppText>
          <VectorIcon
            iconName="keyboard-arrow-down"
            iconPack="MaterialIcons"
            size={22}
            color="gray"
          />
        </TouchableOpacity>
        {!allKitchens.length ? (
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
                placeholder="Search dishes and kitchens"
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

            {!isFiltering && featured.length > 0 && (
              <>
                <AppText className="mt-4 text-lg font-semibold">
                  Featured
                </AppText>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {featured.map(item => dishCard(item, 'w-52 p-1'))}
                </ScrollView>
              </>
            )}
            {kitchenLists.map(
              ({title, list}) =>
                list.length > 0 && (
                  <View key={title}>
                    <AppText className="mt-4 text-lg font-semibold">
                      {title}
                    </AppText>
                    {list.map(item => (
                      <KitchenCard key={item._id} kitchen={item} />
                    ))}
                  </View>
                ),
            )}
            {isFiltering && dishes.length > 0 && (
              <>
                <AppText className="mt-4 text-lg font-semibold">Dishes</AppText>
                <View className="flex-row flex-wrap">
                  {dishes
                    .slice(0, MAX_RESULTS)
                    .map(item => dishCard(item, 'w-1/2 p-1'))}
                </View>
              </>
            )}
            {!kitchens.length && !dishes.length && (
              <Message text="Nothing found" />
            )}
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
