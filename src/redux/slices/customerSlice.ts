import {createSlice, isAnyOf, PayloadAction} from '@reduxjs/toolkit';
import {Tokens} from '../../services/api';
import {
  loginUser,
  registerUser,
} from '../../services/operations/authOperations';
import {editUser} from '../../services/operations/userOperation';
import {Customer, Place} from '../../utils/types';

type CustomerState = {
  isLogin: boolean;
  userData: Customer | null;
  addressId?: string; // where to deliver, see useDeliveryAddress
  guestPlace?: Place; // chosen without a login
  token?: string;
  refreshToken?: string;
  isDarkMode: boolean;
  hasSeenOnboarding: boolean;
};

const initialState: CustomerState = {
  isLogin: false,
  userData: null,
  isDarkMode: false,
  hasSeenOnboarding: false,
};

const signedOut = ({
  isDarkMode,
  hasSeenOnboarding,
}: CustomerState): CustomerState => ({
  ...initialState,
  isDarkMode,
  hasSeenOnboarding,
});

const customerSlice = createSlice({
  name: 'customerSlice',
  initialState,
  reducers: {
    setTokens(state, {payload}: PayloadAction<Tokens>) {
      if (state.isLogin) {
        state.token = payload.token;
        state.refreshToken = payload.refreshToken;
      }
    },
    setAddressId(state, {payload}: PayloadAction<string>) {
      state.addressId = payload;
    },
    setGuestPlace(state, {payload}: PayloadAction<Place>) {
      state.guestPlace = payload;
    },
    setIsDarkMode(state, {payload}: PayloadAction<boolean>) {
      state.isDarkMode = payload;
    },
    setOnBoardingStatus(state, {payload}: PayloadAction<boolean>) {
      state.hasSeenOnboarding = payload;
    },
    logout: signedOut,
  },
  extraReducers(builder) {
    builder
      .addCase(editUser.fulfilled, (state, {payload}) => {
        const {address} = payload.data;
        if (address.length > (state.userData?.address.length ?? 0)) {
          state.addressId = address.at(-1)?._id; // deliver to the new one
          state.guestPlace = undefined;
        }
        state.userData = payload.data;
      })
      .addMatcher(
        isAnyOf(loginUser.fulfilled, registerUser.fulfilled),
        (state, {payload}) => {
          state.isLogin = true;
          state.userData = payload.customer;
          state.token = payload.token;
          state.refreshToken = payload.refreshToken;
        },
      );
  },
});

export const {
  setTokens,
  setAddressId,
  setGuestPlace,
  setIsDarkMode,
  setOnBoardingStatus,
  logout,
} = customerSlice.actions;
export default customerSlice.reducer;
