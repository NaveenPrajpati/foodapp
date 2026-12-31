import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {fetchKitchens} from '../../services/operations/dishOperations';
import {Kitchen} from '../../utils/types';

type DashboardState = {
  allKitchens: Kitchen[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  requestId?: string;
};

const initialState: DashboardState = {
  allKitchens: [],
  status: 'idle',
  error: null,
};

export const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setKitchenStatus(
      state,
      {payload}: PayloadAction<{kitchen: string; status: Kitchen['status']}>,
    ) {
      const kitchen = state.allKitchens.find(it => it._id === payload.kitchen);
      if (kitchen) {
        kitchen.status = payload.status;
      }
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchKitchens.pending, (state, {meta}) => {
        state.status = 'loading';
        state.requestId = meta.requestId;
      })
      .addCase(fetchKitchens.fulfilled, (state, {payload, meta}) => {
        if (meta.requestId !== state.requestId) {
          return; // for an address that was changed since
        }
        state.status = 'succeeded';
        state.error = null;
        state.allKitchens = payload;
      })
      .addCase(fetchKitchens.rejected, (state, {payload, meta}) => {
        if (meta.requestId !== state.requestId) {
          return;
        }
        state.status = 'failed';
        state.error = payload?.error ?? 'Could not load kitchens';
      });
  },
});

export const {setKitchenStatus} = dashboardSlice.actions;
export default dashboardSlice.reducer;
