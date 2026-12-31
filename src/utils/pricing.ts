import {CartItem, Dish} from './types';

/** Must match services/pricing.js on the server, which sets the final price. */
export const discountedPrice = (price: number, discount = 0) =>
  Math.round(price * (1 - discount / 100));

export const optionPrice = (dish: Dish, option: number) =>
  discountedPrice(
    dish.availableOptions[option]?.price ?? dish.price ?? 0,
    dish.discount,
  );

/** One portion with its extras, which the discount of the dish does not lower. */
export const itemPrice = ({
  product,
  option,
  extras = [],
}: Omit<CartItem, 'quantity'>) =>
  (product.extras ?? [])
    .filter(({name}) => extras.includes(name))
    .reduce((total, {price}) => total + price, optionPrice(product, option));
