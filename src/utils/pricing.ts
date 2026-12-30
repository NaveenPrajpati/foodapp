import {CartItem, Dish} from './types';

/** Must match services/pricing.js on the server, which sets the final price. */
export const discountedPrice = (price: number, discount = 0) =>
  Math.round(price * (1 - discount / 100));

export const optionPrice = (dish: Dish, option: number) =>
  discountedPrice(
    dish.availableOptions[option]?.price ?? dish.price ?? 0,
    dish.discount,
  );

export const itemsTotal = (items: CartItem[]) =>
  items.reduce(
    (total, {product, option, quantity}) =>
      total + optionPrice(product, option) * quantity,
    0,
  );
