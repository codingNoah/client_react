import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Thread } from "@/modules/messaging/components/MessageListItem";

interface ChatWindowState {
  thread: Thread;
  minimized?: boolean;
  // Optionally: position, zIndex, etc.
}

interface MessagingState {
  inboxOpen: boolean;
  openChats: ChatWindowState[];
  activeMobileChat: Thread | null;
}

const initialState: MessagingState = {
  inboxOpen: false,
  openChats: [],
  activeMobileChat: null,
};

const messagingSlice = createSlice({
  name: "messaging",
  initialState,
  reducers: {
    openInbox(state) {
      state.inboxOpen = true;
    },
    closeInbox(state) {
      state.inboxOpen = false;
    },
    openChat(state, action: PayloadAction<Thread>) {
      console.log("openChat reducer called with:", action.payload);
      console.log("Current openChats:", state.openChats);
      // Only open if not already open
      if (!state.openChats.some((c) => c.thread.id === action.payload.id)) {
        state.openChats.push({ thread: action.payload });
        console.log(
          "Added chat to openChats. New length:",
          state.openChats.length,
        );
      } else {
        console.log("Chat already open, not adding");
      }
    },
    closeChat(state, action: PayloadAction<string | number>) {
      state.openChats = state.openChats.filter(
        (c) => c.thread.id !== action.payload,
      );
    },
    focusChat(state, action: PayloadAction<string | number>) {
      // Move chat to end (top/front)
      const idx = state.openChats.findIndex(
        (c) => c.thread.id === action.payload,
      );
      if (idx !== -1) {
        const [chat] = state.openChats.splice(idx, 1);
        state.openChats.push(chat);
      }
    },
    minimizeChat(state, action: PayloadAction<string | number>) {
      const chat = state.openChats.find((c) => c.thread.id === action.payload);
      if (chat) chat.minimized = true;
    },
    restoreChat(state, action: PayloadAction<string | number>) {
      const chat = state.openChats.find((c) => c.thread.id === action.payload);
      if (chat) chat.minimized = false;
    },
    // Mobile-specific
    openMobileChat(state, action: PayloadAction<Thread>) {
      state.activeMobileChat = action.payload;
    },
    closeMobileChat(state) {
      state.activeMobileChat = null;
    },
  },
});

export const {
  openInbox,
  closeInbox,
  openChat,
  closeChat,
  focusChat,
  minimizeChat,
  restoreChat,
  openMobileChat,
  closeMobileChat,
} = messagingSlice.actions;

export default messagingSlice.reducer;
