import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@/redux/store";

interface CrmState {
  locationId: string | null;
  locationName: string | null;
  isConnected: boolean;
}

const initialState: CrmState = {
  locationId: null,
  locationName: null,
  isConnected: false,
};

export const crmSlice = createSlice({
  name: "crm",
  initialState,
  reducers: {
    setCrmConnection: (state, action: PayloadAction<{ locationId: string; locationName: string }>) => {
      state.locationId = action.payload.locationId;
      state.locationName = action.payload.locationName;
      state.isConnected = true;
    },
    clearCrmConnection: (state) => {
      state.locationId = null;
      state.locationName = null;
      state.isConnected = false;
    },
  },
});

export const { setCrmConnection, clearCrmConnection } = crmSlice.actions;

export const selectCrmConnection = (state: RootState) => state.crm;

export default crmSlice.reducer;