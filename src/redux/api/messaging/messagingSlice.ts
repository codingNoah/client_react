import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Thread } from "@/modules/messaging/types/thread";
import type { ChatMessage } from "@/modules/messaging/types/chatMessage";
import { getDefaultGroupNameFromUsers, sortMessagesChronologically } from "@/lib/utils";
import { messagingApi } from "./messagingApi"; // <-- Make sure this is imported


export interface ChatWindowState {
  thread: Thread;
  minimized?: boolean;
  expanded?: boolean;
  type: "property" | "general" | "one-on-one";
}

interface MessagingState {
  inboxOpen: boolean;
  inboxExpanded: boolean;
  inboxModalOpen: boolean; // New state for modal mode
  selectedModalThread: Thread | null; // Track selected thread in modal
  openChats: ChatWindowState[];
  openWindows: Array<{ type: "chat"; id: string } | { type: "new-thread" }>;
  activeMobileChat: Thread | null;
  activeMobileNewThreadType: "property" | "general" | null;
  newThreadWindowOpen: boolean;
  newThreadWindowMinimized: boolean;
  newThreadType: "property" | "general" | null;
  minimizedMobileChats: Thread[];
  typing: Record<string, { senderId: string, chatType: string } | undefined>;
  // Message visibility tracking
  seenMessages: string[]; // messageIds that have been seen locally
  // Message operations state
  replyToMessage: Record<string, { messageId: string; content: string; senderId: string } | null>; // threadId -> reply info
  editingMessage: Record<string, { messageId: string; originalContent: string } | null>; // threadId -> editing info
}

const initialState: MessagingState = {
  inboxOpen: false,
  inboxExpanded: false,
  inboxModalOpen: false,
  selectedModalThread: null,
  openChats: [],
  openWindows: [],
  activeMobileChat: null,
  activeMobileNewThreadType: null,
  newThreadWindowOpen: false,
  newThreadWindowMinimized: false,
  newThreadType: null,
  minimizedMobileChats: [],
  typing: {},
  // Message visibility tracking
  seenMessages: [],
  // Message operations state
  replyToMessage: {},
  editingMessage: {},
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
    expandInbox(state) {
      state.inboxExpanded = true;
    },
    minimizeInbox(state) {
      state.inboxExpanded = false;
    },
    toggleInboxExpand(state) {
      state.inboxExpanded = !state.inboxExpanded;
    },
    openInboxModal(state) {
      state.inboxModalOpen = true;
      state.inboxOpen = false; // Close the popup when opening modal
    },
    closeInboxModal(state) {
      state.inboxModalOpen = false;
      state.selectedModalThread = null; // Clear selected thread when closing modal
    },
    setSelectedModalThread(state, action: PayloadAction<Thread | null>) {
      state.selectedModalThread = action.payload;
    },
    openChat(
      state,
      action: PayloadAction<{ thread: Thread; expanded?: boolean }>,
    ) {
      const { thread, expanded } = action.payload;
      console.log("openChat dispatching", thread);
      if (!state.openChats.some((c) => c.thread.id === thread.id)) {
        state.openChats.push({
          thread,
          expanded: expanded ?? true,
          type: thread.type ?? "general",
        });
      }
      if (
        !state.openWindows.some(
          (w) => w.type === "chat" && w.id === String(thread.id),
        )
      ) {
        state.openWindows.push({ type: "chat", id: String(thread.id) });
      }

      console.log("openChats finally", state.openChats);
    },
    closeChat(state, action: PayloadAction<string | number>) {
      state.openChats = state.openChats.filter(
        (c) => c.thread.id !== action.payload,
      );
      state.openWindows = state.openWindows.filter(
        (w) => !(w.type === "chat" && w.id === String(action.payload)),
      );
    },
    focusChat(state, action: PayloadAction<string | number>) {
      const idx = state.openChats.findIndex(
        (c) => c.thread.id === action.payload,
      );
      if (idx !== -1) {
        const [chat] = state.openChats.splice(idx, 1);
        state.openChats.push(chat);
      }
    },
    expandChat(state, action: PayloadAction<string | number>) {
      const chat = state.openChats.find((c) => c.thread.id === action.payload);
      if (chat) {
        chat.expanded = true;
      }
    },

    minimizeChat(state, action: PayloadAction<string | number>) {
      const chat = state.openChats.find((c) => c.thread.id === action.payload);
      if (chat) {
        chat.minimized = true;
      }
    },

    toggleChatExpand(state, action: PayloadAction<string | number>) {
      const chat = state.openChats.find((c) => c.thread.id === action.payload);
      if (chat) {
        chat.expanded = !chat.expanded;
      }
    },

    restoreChat(state, action: PayloadAction<string | number>) {
      const chat = state.openChats.find((c) => c.thread.id === action.payload);
      if (chat) chat.minimized = false;
    },
    appendMessageToThread(
      state,
      action: PayloadAction<{
        threadId: string | number;
        message: ChatMessage;
      }>,
    ) {
      const { threadId, message } = action.payload;

      // Track if chat is open (desktop or mobile)
      const chat = state.openChats.find((c) => c.thread.id === threadId);

      // Update openChats (desktop)
      if (chat) {
        if (!chat.thread.messages) chat.thread.messages = [];
        chat.thread.messages.unshift(message);
      }
      // Update activeMobileChat (mobile)
      if (state.activeMobileChat && state.activeMobileChat.id === threadId) {
        if (!state.activeMobileChat.messages)
          state.activeMobileChat.messages = [];
        state.activeMobileChat.messages.unshift(message);
      }
      // Update selectedModalThread (InboxModal)
      if (state.selectedModalThread && state.selectedModalThread.id === threadId) {
        if (!state.selectedModalThread.messages) state.selectedModalThread.messages = [];
        state.selectedModalThread.messages.unshift(message);
      }

      // Always re-sort the entire list after any modification
      const openChat = state.openChats.find(c => String(c.thread.id) === String(threadId));
      if (openChat) {
        openChat.thread.messages = sortMessagesChronologically(openChat.thread.messages);
      } else if (state.activeMobileChat && state.activeMobileChat.id === threadId) {
        state.activeMobileChat.messages = sortMessagesChronologically(state.activeMobileChat.messages);
      } else if (state.selectedModalThread && state.selectedModalThread.id === threadId) {
        state.selectedModalThread.messages = sortMessagesChronologically(state.selectedModalThread.messages);
      }
      
    },
    // Mobile-specific
    openMobileChat(state, action: PayloadAction<Thread>) {
      state.activeMobileChat = action.payload;
    },
    closeMobileChat(state) {
      state.activeMobileChat = null;
    },
    openNewThreadWindow(state) {
      state.newThreadWindowOpen = true;
      state.newThreadWindowMinimized = false;
      if (!state.openWindows.some((w) => w.type === "new-thread")) {
        state.openWindows.push({ type: "new-thread" });
      }
    },
    closeNewThreadWindow(state) {
      state.newThreadWindowOpen = false;
      state.newThreadWindowMinimized = false;
      state.newThreadType = null;
      state.openWindows = state.openWindows.filter(
        (w) => w.type !== "new-thread",
      );
    },
    minimizeNewThreadWindow(state) {
      state.newThreadWindowMinimized = true;
    },
    restoreNewThreadWindow(state) {
      state.newThreadWindowMinimized = false;
    },
    focusWindow(
      state,
      action: PayloadAction<{ type: "chat" | "new-thread"; id?: string }>,
    ) {
      const idx = state.openWindows.findIndex(
        (w) =>
          w.type === action.payload.type &&
          (w.type !== "chat" || w.id === action.payload.id),
      );
      if (idx !== -1) {
        const [win] = state.openWindows.splice(idx, 1);
        state.openWindows.push(win);
      }
    },
    setNewThreadType(state, action: PayloadAction<"property" | "general">) {
      state.newThreadType = action.payload;
    },
    resetNewThreadType(state) {
      state.newThreadType = null;
    },
    setActiveMobileNewThreadType(
      state,
      action: PayloadAction<"property" | "general">,
    ) {
      state.activeMobileNewThreadType = action.payload;
    },
    clearActiveMobileNewThreadType(state) {
      state.activeMobileNewThreadType = null;
    },
    minimizeMobileChat(state) {
      if (state.activeMobileChat) {
        // Only add if not already minimized
        if (!state.minimizedMobileChats.some(t => t.id === state.activeMobileChat?.id)) {
          state.minimizedMobileChats.push(state.activeMobileChat);
        }
        state.activeMobileChat = null;
      }
    },
    restoreMobileChat(state, action: PayloadAction<string | number>) {
      const idx = state.minimizedMobileChats.findIndex(t => t.id === action.payload);
      if (idx !== -1) {
        state.activeMobileChat = state.minimizedMobileChats[idx];
        state.minimizedMobileChats.splice(idx, 1);
      }
    },
    dismissMobileChat(state, action: PayloadAction<string | number>) {
      state.minimizedMobileChats = state.minimizedMobileChats.filter(t => t.id !== action.payload);
    },

   
    setMessagesForThread(state, action: PayloadAction<{ threadId: string | number; messages: ChatMessage[] }>) {
      const { threadId, messages } = action.payload;

      const openChat = state.openChats.find(c => c.thread.id === threadId);
      if (openChat) {
        openChat.thread.messages = sortMessagesChronologically(messages); 
      }
 
      if (state.activeMobileChat && state.activeMobileChat.id === threadId) {
        state.activeMobileChat.messages = sortMessagesChronologically(messages); 
      }

      // Handle selectedModalThread (InboxModal case)
      if (state.selectedModalThread && state.selectedModalThread.id === threadId) {
        state.selectedModalThread.messages = sortMessagesChronologically(messages);
      }
    },

    clearMessagesForThread(state, action: PayloadAction<{ threadId: string | number }>) {
        const { threadId } = action.payload;
        const chat = state.openChats.find(c => c.thread.id === threadId);
        if (chat) {
            chat.thread.messages = [];
        }
        if (state.activeMobileChat?.id === threadId) {
            state.activeMobileChat.messages = [];
        }
        // Handle selectedModalThread (InboxModal case)
        if (state.selectedModalThread?.id === threadId) {
            state.selectedModalThread.messages = [];
        }
    },
    userTyping(state, action: PayloadAction<{ chatId: string; senderId: string; chatType: string }>) {
      const { chatId, senderId, chatType } = action.payload;
      state.typing[chatId] = { senderId, chatType };
    },
    stopTyping(state, action: PayloadAction<{ chatId: string }>) {
      delete state.typing[action.payload.chatId];
    },
    updateMessageStatus(state, action: PayloadAction<{ 
      messageId: string; 
      status: 'delivered' | 'read' | 'sent' | 'failed';
      newMessageId?: string;
      threadId: string; 
    }>) {
      const { messageId, status, newMessageId, threadId } = action.payload;
      console.log("updateMessageStatus dispatching", "messageId", messageId, "status", status, "newMessageId", newMessageId, "threadId", threadId);

      function updateStatusInMessages(messages: ChatMessage[] | undefined) {
        if (!messages) return false;
        const msg = messages.find(m => m.messageId === messageId);
        if (msg) {
          if (newMessageId) {
            msg.messageId = newMessageId;
          }
          if (msg.status !== 'read') {
            msg.status = status;
          }
          return true;
        }
        return false;
      }

      // Only update the specified thread
      const chat = state.openChats.find(c => String(c.thread.id) === String(threadId));
      if (chat) {
        updateStatusInMessages(chat.thread.messages);
      }

      // Try to update in activeMobileChat if it matches threadId
      if (state.activeMobileChat && String(state.activeMobileChat.id) === String(threadId)) {
        updateStatusInMessages(state.activeMobileChat.messages);
      }

      // Handle selectedModalThread (InboxModal case)
      if (state.selectedModalThread && state.selectedModalThread.id === threadId) {
        updateStatusInMessages(state.selectedModalThread.messages);
      }
    },

    updateMessageStatusToReceiver(state, action: PayloadAction<{ 
      messageId: string; 
      status: 'delivered' | 'read' | 'sent' | 'failed';
      newMessageId?: string;
      threadId: string; 
    }>) {
      const { threadId } = action.payload;

      console.log("updateMessageStatusToReceiver dispatching", "threadId", threadId);
      // Note: Chat summaries are managed by RTK Query, not this slice
    },

    prependMessages(state, action: PayloadAction<{ threadId: string | number; messages: ChatMessage[] }>) {
      const { threadId, messages } = action.payload;
      let messageList: ChatMessage[] | undefined;

      const openChat = state.openChats.find(
        (c) => String(c.thread.id) === String(threadId)
      );

      if (openChat) {
        if (!openChat.thread.messages) openChat.thread.messages = [];
        messageList = openChat.thread.messages;
      } else if (
        state.activeMobileChat &&
        String(state.activeMobileChat.id) === String(threadId)
      ) {
        if (!state.activeMobileChat.messages) state.activeMobileChat.messages = [];
        messageList = state.activeMobileChat.messages;
      } else if (
        state.selectedModalThread &&
        String(state.selectedModalThread.id) === String(threadId)
      ) {
        if (!state.selectedModalThread.messages) state.selectedModalThread.messages = [];
        messageList = state.selectedModalThread.messages;
      }

      if (messageList) {
        const existingIds = new Set(messageList.map(m => m.messageId));
        const uniqueNewMessages = messages.filter(m => !existingIds.has(m.messageId));
        
        const combined = [...messageList, ...uniqueNewMessages]; // Combine old and new

        // Sort the entire combined list and write back to the correct target
        const sorted = sortMessagesChronologically(combined);

        const chat = state.openChats.find(c => String(c.thread.id) === String(threadId));
        if (chat) {
          chat.thread.messages = sorted;
        } else if (
          state.activeMobileChat &&
          String(state.activeMobileChat.id) === String(threadId)
        ) {
          state.activeMobileChat.messages = sorted;
        } else if (
          state.selectedModalThread &&
          String(state.selectedModalThread.id) === String(threadId)
        ) {
          state.selectedModalThread.messages = sorted;
        }
      }
    },

    // Strictly prepend older page without resorting the entire list
    prependOlderMessages(state, action: PayloadAction<{ threadId: string | number; messages: ChatMessage[] }>) {
      const { threadId, messages } = action.payload;
      let listRef: ChatMessage[] | undefined;
      const openChat = state.openChats.find(c => String(c.thread.id) === String(threadId));
      if (openChat) {
        if (!openChat.thread.messages) openChat.thread.messages = [];
        listRef = openChat.thread.messages;
      } else if (state.activeMobileChat && String(state.activeMobileChat.id) === String(threadId)) {
        if (!state.activeMobileChat.messages) state.activeMobileChat.messages = [];
        listRef = state.activeMobileChat.messages;
      } else if (state.selectedModalThread && String(state.selectedModalThread.id) === String(threadId)) {
        if (!state.selectedModalThread.messages) state.selectedModalThread.messages = [];
        listRef = state.selectedModalThread.messages;
      }

      if (listRef) {
        const existingIds = new Set(listRef.map(m => m.messageId));
        const unique = messages.filter(m => !existingIds.has(m.messageId));
        if (unique.length > 0) {
          // Older messages belong at the start; do not re-sort the entire list
          listRef.splice(0, 0, ...unique);
        }
      }
    },

    // Strictly append newer page without resorting the entire list
    appendNewerMessages(state, action: PayloadAction<{ threadId: string | number; messages: ChatMessage[] }>) {
      const { threadId, messages } = action.payload;
      let listRef: ChatMessage[] | undefined;
      const openChat = state.openChats.find(c => String(c.thread.id) === String(threadId));
      if (openChat) {
        if (!openChat.thread.messages) openChat.thread.messages = [];
        listRef = openChat.thread.messages;
      } else if (state.activeMobileChat && String(state.activeMobileChat.id) === String(threadId)) {
        if (!state.activeMobileChat.messages) state.activeMobileChat.messages = [];
        listRef = state.activeMobileChat.messages;
      } else if (state.selectedModalThread && String(state.selectedModalThread.id) === String(threadId)) {
        if (!state.selectedModalThread.messages) state.selectedModalThread.messages = [];
        listRef = state.selectedModalThread.messages;
      }

      if (listRef) {
        const existingIds = new Set(listRef.map(m => m.messageId));
        const unique = messages.filter(m => !existingIds.has(m.messageId));
        if (unique.length > 0) {
          listRef.push(...unique);
        }
      }
    },

    // Message seen tracking
    markMessageAsSeen(state, action: PayloadAction<{ messageId: string; threadId: string | number }>) {
      const { messageId } = action.payload;
      
      // Add to seen messages (only if not already there)
      if (!state.seenMessages.includes(messageId)) {
        state.seenMessages.push(messageId);
      }
      
      // Note: Chat summaries are managed by RTK Query, not this slice
    },

    // Clear seen messages (for cleanup)
    clearSeenMessages(state) {
      state.seenMessages = [];
    },

    // Message Operations
    deleteMessage(state, action: PayloadAction<{ messageId: string; threadId: string | number; deleteForEveryone?: boolean; senderId: string }>) {
      const { messageId, threadId, deleteForEveryone = false, senderId } = action.payload;
      
      function deleteMessageInThread(messages: ChatMessage[] | undefined) {
        if (!messages) return;
        const messageIndex = messages.findIndex(m => m.messageId === messageId);
        if (messageIndex !== -1) {
          if (deleteForEveryone) {
            messages[messageIndex].isDeletedForEveryone = true;
            messages[messageIndex].message = "This message was deleted";
          } else {
            messages[messageIndex].deletedForUsers = [...(messages[messageIndex].deletedForUsers || []), senderId];
            messages[messageIndex].message = "You deleted this message";
          }
        }
      }

      // Update in openChats
      const chat = state.openChats.find(c => String(c.thread.id) === String(threadId));
      if (chat) {
        deleteMessageInThread(chat.thread.messages);
      }

      // Update in activeMobileChat
      if (state.activeMobileChat && String(state.activeMobileChat.id) === String(threadId)) {
        deleteMessageInThread(state.activeMobileChat.messages);
      }

      // Handle selectedModalThread (InboxModal case)
      if (state.selectedModalThread && state.selectedModalThread.id === threadId) {
        deleteMessageInThread(state.selectedModalThread.messages);
      }

    },

    editMessage(state, action: PayloadAction<{ messageId: string; newContent: string; threadId: string | number }>) {
      const { messageId, newContent, threadId } = action.payload;
      
      function editMessageInThread(messages: ChatMessage[] | undefined) {
        if (!messages) return;
        const message = messages.find(m => m.messageId === messageId);
        if (message) {
          message.message = newContent;
          message.isEdited = true;
          message.editedAt = Date.now();
        }
      }

      // Update in openChats
      const chat = state.openChats.find(c => String(c.thread.id) === String(threadId));
      if (chat) {
        editMessageInThread(chat.thread.messages);
      }

      // Update in activeMobileChat
      if (state.activeMobileChat && String(state.activeMobileChat.id) === String(threadId)) {
        editMessageInThread(state.activeMobileChat.messages);
      }

      if (state.selectedModalThread && state.selectedModalThread.id === threadId) {
        editMessageInThread(state.selectedModalThread.messages);
      }
    },

    setReplyToMessage(state, action: PayloadAction<{ messageId: string; content: string; senderId: string; threadId: string | number }>) {
      const { messageId, content, senderId, threadId } = action.payload;
      state.replyToMessage[String(threadId)] = { messageId, content, senderId };
    },

    clearReplyToMessage(state, action: PayloadAction<{ threadId: string | number }>) {
      const { threadId } = action.payload;
      delete state.replyToMessage[String(threadId)];
    },

    setEditingMessage(state, action: PayloadAction<{ messageId: string; originalContent: string; threadId: string | number }>) {
      const { messageId, originalContent, threadId } = action.payload;
      state.editingMessage[String(threadId)] = { messageId, originalContent };
    },

    clearEditingMessage(state, action: PayloadAction<{ threadId: string | number }>) {
      const { threadId } = action.payload;
      delete state.editingMessage[String(threadId)];
    },
  },
});

export const {
  openInbox,
  closeInbox,
  expandInbox,
  minimizeInbox,
  toggleInboxExpand,
  openInboxModal,
  closeInboxModal,
  setSelectedModalThread,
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
  openNewThreadWindow,
  closeNewThreadWindow,
  minimizeNewThreadWindow,
  restoreNewThreadWindow,
  focusWindow,
  setNewThreadType,
  resetNewThreadType,
  setActiveMobileNewThreadType,
  clearActiveMobileNewThreadType,
  minimizeMobileChat,
  restoreMobileChat,
  dismissMobileChat,
  setMessagesForThread,
  clearMessagesForThread,
  userTyping,
  stopTyping,
  updateMessageStatus,
  updateMessageStatusToReceiver,
  prependMessages,
  prependOlderMessages,
  appendNewerMessages,
  // Message seen tracking actions
  markMessageAsSeen,
  clearSeenMessages,
  deleteMessage,
  editMessage,
  setReplyToMessage,
  clearReplyToMessage,
  setEditingMessage,
  clearEditingMessage,
} = messagingSlice.actions;


export const createThread =
  ({
    users,
    firstMessage,
    isMobile,
    currentUserId,
  }: {
    type: "property" | "general" | "one-on-one";
    users: Array<{ id: string; name: string; avatar: string }>;
    firstMessage: string;
    isMobile?: boolean;
    currentUserId?: string;
  }) =>
  async (dispatch: any, getState: any) => {

    if (users.length === 1) {
      const recipient = users[0];
      if (!recipient) return;

      try {
        await dispatch(
          messagingApi.endpoints.sendOneToOneMessage.initiate({
            sender: currentUserId || '',
            recipient: recipient.id,
            message: firstMessage,
          })
        ).unwrap();

        const tempThreadForUi: Thread = {
          id: recipient.id,
          avatars: [recipient.avatar],
          names: recipient.name,
          lastMessage: firstMessage,
          timestamp: new Date().getTime(),
          type: 'one-on-one',
          messages: [],
        };

        // Add to chat summary cache
        const state = getState();
        const userId = currentUserId || state.auth?.user?.id;
        if (userId) {
          dispatch(
            messagingApi.util.updateQueryData(
              'getChatSummaries',
              { sender: userId },
              (draft: any) => {
                if (!draft.result) draft.result = [];
                // Only add if not already present
                const exists = draft.result.some(
                  (item: any) =>
                    ('partner' in item ? item.partner : item.groupId) === String(tempThreadForUi.id)
                );
                if (!exists) {
                  draft.result.unshift({
                    partner: tempThreadForUi.id,
                    userDetails: {
                      id: recipient.id,
                      name: recipient.name,
                      img: recipient.avatar,
                    },
                    lastMessage: tempThreadForUi.lastMessage,
                    lastMessageTimestamp: tempThreadForUi.timestamp,
                    lastMessageStatus: 'sent',
                    unreadCount: 0,
                    type: 'one-on-one',
                  });
                }
              }
            )
          );
        }

        dispatch(closeNewThreadWindow());
        if (isMobile) {
          dispatch(openMobileChat(tempThreadForUi));
          dispatch(clearActiveMobileNewThreadType());
        } else {
          dispatch(openChat({ thread: tempThreadForUi, expanded: true }));
        }
      } catch (error) {
        console.error("Failed to send one-to-one message:", error);
      }
    } else {
      const userIds = users.map((u) => u.id);
      const allUserIds = [...new Set([...userIds, currentUserId || ''])];

      try {
        const apiResponse = await dispatch(
          messagingApi.endpoints.createGroup.initiate({
            initialMembers: allUserIds,
            name: getDefaultGroupNameFromUsers(users),
            propertyId: "general-message-thread"
          })
        ).unwrap();

        const newGroupThread: Thread = {
          id: apiResponse.groupId,
          avatars: users.map(u => u.avatar),
          names: apiResponse.name,
          lastMessage: firstMessage.trim() || "Group created",
          timestamp: apiResponse.createdAt,
          type: 'general',
          messages: [],
        };

        if (firstMessage.trim() && newGroupThread.id) {
          await dispatch(
            messagingApi.endpoints.sendGroupMessage.initiate({
              groupId: newGroupThread.id,
              content: firstMessage,
            })
          );
        }

        // Add to chat summary cache
        const state = getState();
        const userId = currentUserId || state.auth?.user?.id;
        if (userId) {
          dispatch(
            messagingApi.util.updateQueryData(
              'getChatSummaries',
              { sender: userId },
              (draft: any) => {
                if (!draft.result) draft.result = [];
                // Only add if not already present
                const exists = draft.result.some(
                  (item: any) =>
                    ('partner' in item ? item.partner : item.groupId) === String(newGroupThread.id)
                );
                if (!exists) {
                  draft.result.unshift({
                    groupId: newGroupThread.id,
                    name: newGroupThread.names,
                    avatars: newGroupThread.avatars,
                    lastMessage: newGroupThread.lastMessage,
                    lastMessageTimestamp: newGroupThread.timestamp,
                    unreadCount: 0,
                    type: 'general',
                  });
                }
              }
            )
          );
        }

        dispatch(closeNewThreadWindow());
        if (isMobile) {
          dispatch(openMobileChat(newGroupThread));
          dispatch(clearActiveMobileNewThreadType());
        } else {
          dispatch(openChat({ thread: newGroupThread, expanded: true }));
        }
      } catch (error) {
        console.error("Failed to create group:", error);
      }
    }
  }

export default messagingSlice.reducer;
