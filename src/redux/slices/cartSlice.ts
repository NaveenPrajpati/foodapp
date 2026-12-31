import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {fetchKitchens} from '../../services/operations/dishOperations';
import {itemKey} from '../../utils/menu';
import {CartItem} from '../../utils/types';
import {logout} from './customerSlice';

const initialState: {dishes: CartItem[]} = {dishes: []};

const cartSlice = createSlice({
  name: 'cartSlice',
  initialState,
  reducers: {
    /**
     * Sets the quantity of a dish with its size and extras. An order goes to one kitchen, so
     * a dish from another kitchen starts a new cart.
     */
    setDish(state, {payload}: PayloadAction<CartItem>) {
      const {product} = payload;
      state.dishes = state.dishes.filter(
        item => item.product.kitchen === product.kitchen,
      );
      const index = state.dishes.findIndex(
        item => itemKey(item) === itemKey(payload),
      );
      if (index === -1) {
        state.dishes.push(payload);
      } else {
        state.dishes[index] = payload;
      }
    },
    setCart(state, {payload}: PayloadAction<CartItem[]>) {
      state.dishes = payload;
    },
    changeQuantity(
      state,
      {payload}: PayloadAction<{index: number; by: number}>,
    ) {
      const item = state.dishes[payload.index];
      if (item) {
        item.quantity = Math.max(1, item.quantity + payload.by);
      }
    },
    removeDish(state, {payload}: PayloadAction<number>) {
      state.dishes.splice(payload, 1);
    },
    emptyCart() {
      return initialState;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(logout, () => initialState)
      .addCase(fetchKitchens.fulfilled, (state, {payload}) => {
        // The cart is kept between visits, so prices in it can be out of date.
        const menu = new Map(
          payload.flatMap(kitchen =>
            kitchen.menuItems.map(dish => [dish._id, dish]),
          ),
        );
        for (const item of state.dishes) {
          item.product = menu.get(item.product._id) ?? item.product;
        }
      });
  },
});

export const {setDish, setCart, changeQuantity, removeDish, emptyCart} =
  cartSlice.actions;
export default cartSlice.reducer;
