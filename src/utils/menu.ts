import {CartItem, Dish, Kitchen, Order} from './types';

type DishFilter = {search: string; category: string; vegOnly: boolean};

export const filterDishes = (
  dishes: Dish[],
  {search, category, vegOnly}: DishFilter,
) => {
  const query = search.trim().toLowerCase();
  return dishes.filter(
    dish =>
      dish.name.toLowerCase().includes(query) &&
      (!category || dish.category === category) &&
      (!vegOnly || dish.isVeg !== false),
  );
};

export type FoundDish = {dish: Dish; kitchen: Kitchen};

/**
 * Searches every kitchen. Without a filter all kitchens are returned; with one,
 * only those whose name was searched for. Dishes keep the order of the kitchens.
 */
export const searchKitchens = (kitchens: Kitchen[], filter: DishFilter) => {
  const query = filter.search.trim().toLowerCase();
  const byName = query && !filter.category && !filter.vegOnly;
  const isFiltering = Boolean(query || filter.category || filter.vegOnly);
  return {
    kitchens: kitchens.filter(({kitchenname}) =>
      byName ? kitchenname.toLowerCase().includes(query) : !isFiltering,
    ),
    dishes: kitchens.flatMap((kitchen): FoundDish[] =>
      filterDishes(kitchen.menuItems, filter).map(dish => ({dish, kitchen})),
    ),
  };
};

/** What is still on the menu from an old order, ready to go in the cart. */
export const reorderItems = (order: Order, kitchens: Kitchen[]): CartItem[] => {
  const kitchen = kitchens.find(it => it._id === order.kitchen?._id);
  return order.dishes.flatMap(({dishId, option, quantity}) => {
    const product = kitchen?.menuItems.find(it => it._id === dishId?._id);
    if (!product) {
      return [];
    }
    const {availableOptions} = product;
    const stillSold = !availableOptions.length || availableOptions[option];
    return stillSold ? [{product, option, quantity}] : [];
  });
};
