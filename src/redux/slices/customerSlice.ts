import {createSlice, isAnyOf, PayloadAction} from '@reduxjs/toolkit';
import {Tokens} from '../../services/api';
import {
  loginUser,
  registerUser,
} from '../../services/operations/authOperations';
import {editUser} from '../../services/operations/userOperation';
import {Customer} from '../../utils/types';

type CustomerState = {
  isLogin: boolean;
  userData: Customer | null;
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

export const {setTokens, setIsDarkMode, setOnBoardingStatus, logout} =
  customerSlice.actions;
export default customerSlice.reducer;
