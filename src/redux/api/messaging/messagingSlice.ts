import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Thread } from '@/modules/messaging/components/MessageListItem';
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';

export interface ChatWindowState {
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
  name: 'messaging',
  initialState,
  reducers: {
    openInbox(state) {
      state.inboxOpen = true;
    },
    closeInbox(state) {
      state.inboxOpen = false;
    },
    openChat(state, action: PayloadAction<Thread>) {
      // Only open if not already open
      if (!state.openChats.some(c => c.thread.id === action.payload.id)) {
        state.openChats.push({ thread: action.payload });
      }
    },
    closeChat(state, action: PayloadAction<string | number>) {
      state.openChats = state.openChats.filter(c => c.thread.id !== action.payload);
    },
    focusChat(state, action: PayloadAction<string | number>) {
      // Move chat to end (top/front)
      const idx = state.openChats.findIndex(c => c.thread.id === action.payload);
      if (idx !== -1) {
        const [chat] = state.openChats.splice(idx, 1);
        state.openChats.push(chat);
      }
    },
    minimizeChat(state, action: PayloadAction<string | number>) {
      const chat = state.openChats.find(c => c.thread.id === action.payload);
      if (chat) chat.minimized = true;
    },
    restoreChat(state, action: PayloadAction<string | number>) {
      const chat = state.openChats.find(c => c.thread.id === action.payload);
      if (chat) chat.minimized = false;
    },
    // Append a message to a thread by threadId
    appendMessageToThread(state, action: PayloadAction<{ threadId: string | number, message: ChatMessage }>) {
      const { threadId, message } = action.payload;
      const chat = state.openChats.find(c => c.thread.id === threadId);
      if (chat) {
        if (!chat.thread.messages) chat.thread.messages = [];
        chat.thread.messages.unshift(message); // Add to start for reverse order
      }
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
  appendMessageToThread,
} = messagingSlice.actions;

export default messagingSlice.reducer;
