import { createSlice } from '@reduxjs/toolkit';

interface MessagingState {
  isMessagePopupOpen: boolean;
}

const initialState: MessagingState = {
  isMessagePopupOpen: false,
};

const messagingSlice = createSlice({
  name: 'messaging',
  initialState,
  reducers: {
    openMessagePopup(state) {
      state.isMessagePopupOpen = true;
    },
    closeMessagePopup(state) {
      state.isMessagePopupOpen = false;
    },
    toggleMessagePopup(state) {
      state.isMessagePopupOpen = !state.isMessagePopupOpen;
    },
  },
});

export const { openMessagePopup, closeMessagePopup, toggleMessagePopup } = messagingSlice.actions;
export default messagingSlice.reducer;
