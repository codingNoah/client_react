import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Thread } from '@/modules/messaging/components/MessageListItem';
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';

export interface ChatWindowState {
  thread: Thread;
  minimized?: boolean;
  expanded?: boolean;
  // Optionally: position, zIndex, etc.
}

interface MessagingState {
  inboxOpen: boolean;
  inboxExpanded: boolean;
  openChats: ChatWindowState[];
  activeMobileChat: Thread | null;
}

const initialState: MessagingState = {
  inboxOpen: false,
  inboxExpanded: false,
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
    expandInbox(state) {
      state.inboxExpanded = true;
    },
    minimizeInbox(state) {
      state.inboxExpanded = false;
    },
    toggleInboxExpand(state) {
      state.inboxExpanded = !state.inboxExpanded;
    },
    openChat(state, action: PayloadAction<{ thread: Thread, expanded?: boolean }>) {
      const { thread, expanded } = action.payload;
      if (!state.openChats.some(c => c.thread.id === thread.id)) {
        state.openChats.push({ thread, expanded: expanded ?? true });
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
    expandChat(state, action: PayloadAction<string | number>) {
      const chat = state.openChats.find(c => c.thread.id === action.payload);
      if (chat) {
        chat.expanded = true;
      }
    },

    minimizeChat(state, action: PayloadAction<string | number>) {
      const chat = state.openChats.find(c => c.thread.id === action.payload);
      if (chat) {
        chat.minimized = true;
      }
    },
    
    toggleChatExpand(state, action: PayloadAction<string | number>) {
      const chat = state.openChats.find(c => c.thread.id === action.payload);
      if (chat) {
        chat.expanded = !chat.expanded;
      }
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
  expandInbox,
  minimizeInbox,
  toggleInboxExpand,
  openChat,
  closeChat,
  focusChat,
  expandChat,
  minimizeChat,
  toggleChatExpand,
  restoreChat,
  openMobileChat,
  closeMobileChat,
  appendMessageToThread,
} = messagingSlice.actions;

export default messagingSlice.reducer;
