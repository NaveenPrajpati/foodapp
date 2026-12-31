import {reorderItems} from '../src/utils/menu';
import {discountedPrice} from '../src/utils/pricing';
import {
  decodePolyline,
  formatDate,
  toCoordinates,
} from '../src/utils/utilityFunctions';

test('discounts round to whole rupees', () => {
  expect(discountedPrice(180, 10)).toBe(162);
  expect(discountedPrice(99, 15)).toBe(84);
  expect(discountedPrice(50)).toBe(50);
});

test('decodes a route', () => {
  const points = decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@');
  expect(points).toHaveLength(3);
  expect(points[0].latitude).toBeCloseTo(38.5);
  expect(points[2].longitude).toBeCloseTo(-126.453);
});

test('0,0 means no saved location', () => {
  expect(toCoordinates([0, 0])).toBeUndefined();
  expect(toCoordinates(undefined)).toBeUndefined();
  expect(toCoordinates([77, 28])).toEqual([77, 28]);
});

test('dates include the day only when it is not today', () => {
  const noon = new Date();
  noon.setHours(12, 5);
  expect(formatDate(noon)).toBe('12:05 PM');
  expect(formatDate(new Date(2024, 0, 31, 0, 9))).toBe('31/01/24 12:09 AM');
});

test('ordering again keeps only what is still on the menu', () => {
  const soup = {
    _id: 'd1',
    availableOptions: [{name: 'full', price: 10}],
    extras: [{name: 'Bread', price: 5}],
  };
  const kitchens: any = [{_id: 'k1', menuItems: [soup]}];
  const order: any = {
    kitchen: {_id: 'k1'},
    dishes: [
      {
        dishId: {_id: 'd1'},
        option: 0,
        quantity: 2,
        extras: [{name: 'Bread'}, {name: 'Butter'}],
      },
      {dishId: {_id: 'd1'}, option: 4, quantity: 1},
      {dishId: null, option: 0, quantity: 1},
    ],
  };
  expect(reorderItems(order, kitchens)).toEqual([
    {product: soup, option: 0, quantity: 2, extras: ['Bread']},
  ]);
});
