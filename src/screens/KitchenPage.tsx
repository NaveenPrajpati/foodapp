import React, {useMemo, useState} from 'react';
import {Image, ScrollView, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import AppText from '../components/AppText';
import Chip from '../components/Chip';
import Container from '../components/Container';
import DishCard from '../components/DishCard';
import FavouriteButton from '../components/FavouriteButton';
import {deliveryText, openText} from '../components/KitchenCard';
import Message from '../components/Message';
import SelectDishModal from '../components/modals/SelectDishModal';
import Reviews from '../components/Reviews';
import Stars from '../components/Stars';
import {StackParams} from '../navigation';
import {useAppSelector} from '../redux/store';
import {filterDishes, takesOrders} from '../utils/menu';
import {Dish} from '../utils/types';
import {formatTime} from '../utils/utilityFunctions';

type KitchenPageProps = NativeStackScreenProps<StackParams, 'KitchenPage'>;

export default function KitchenPage({route}: KitchenPageProps) {
  const {kitchenId} = route.params;
  const kitchen = useAppSelector(state =>
    state.dashboard.allKitchens.find(it => it._id === kitchenId),
  );
  const [showReviews, setShowReviews] = useState(false);
  const [category, setCategory] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [selected, setSelected] = useState<Dish>();

  const menu = useMemo(() => kitchen?.menuItems ?? [], [kitchen]);
  const categories = useMemo(
    () => [...new Set(menu.map(dish => dish.category))],
    [menu],
  );

  if (!kitchen) {
    return <Message text="This kitchen does not deliver to your address" />;
  }
  const isOpen = kitchen.status === 'open';
  const {openingTime, closingTime} = kitchen;
  const shown = filterDishes(menu, {search: '', category, vegOnly});

  return (
    <>
      <Container>
        <Image
          source={{uri: kitchen.kitchenImg}}
          className="h-44 w-full rounded-2xl bg-gray-200"
        />
        <View className="mt-2 flex-row items-center justify-between">
          <AppText className="flex-1 text-xl font-bold">
            {kitchen.kitchenname}
          </AppText>
          <Stars ratings={kitchen.ratings} />
          <FavouriteButton kitchen={kitchen} />
        </View>
        <Text
          className={`font-semibold ${
            isOpen ? 'text-green-600' : 'text-red-500'
          }`}>
          {openText(kitchen)}
        </Text>
        {openingTime && closingTime && (
          <AppText>
            Usual hours: {formatTime(openingTime)} to {formatTime(closingTime)}
          </AppText>
        )}
        {deliveryText(kitchen) && <AppText>{deliveryText(kitchen)}</AppText>}

        <View className="my-3 flex-row">
          <Chip
            label="Menu"
            selected={!showReviews}
            onPress={() => setShowReviews(false)}
          />
          <Chip
            label="Reviews"
            selected={showReviews}
            onPress={() => setShowReviews(true)}
          />
        </View>

        {showReviews ? (
          <Reviews kitchenId={kitchenId} />
        ) : (
          <>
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
            <View className="mt-2 flex-row flex-wrap pb-6">
              {shown.map(dish => (
                <DishCard
                  key={dish._id}
                  dish={dish}
                  isOpen={isOpen}
                  disabled={!takesOrders(kitchen)}
                  onPress={() => setSelected(dish)}
                  className="w-1/2 p-1"
                />
              ))}
            </View>
            {shown.length === 0 && <Message text="No dishes found" />}
          </>
        )}
      </Container>
      {selected && (
        <SelectDishModal
          item={selected}
          onClose={() => setSelected(undefined)}
        />
      )}
    </>
  );
}
