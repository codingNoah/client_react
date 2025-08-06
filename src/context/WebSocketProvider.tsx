import React, { createContext, useContext, useMemo, useEffect } from 'react';
import useWebSocket, { ReadyState } from 'react-use-websocket';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import {
  appendMessageToThread,
  updateMessageStatus,
  updateMessageStatusToReceiver,
  userTyping,
  stopTyping,
  deleteMessage,
  editMessage
} from '@/redux/api/messaging/messagingSlice';
import { messagingApi } from '@/redux/api/messaging/messagingApi';
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';
import { getOtherIdFromHashPair, stripPrefixWithHash } from '@/lib/utils';
import { selectCurrentUser, selectCurrentToken } from '@/redux/api/auth/userSlice';

// --- Types for Client -> Server actions ---
type OutgoingAction =
  | { action: 'subscribe_to_presence'; payload: { userIds: string[] } }
  | { action: 'chat_opened'; payload: { chatId: string } }
  | { action: 'chat_closed'; payload: { chatId: string } }
  | { action: 'start_typing'; payload: { chatId: string; senderId: string; chatType: string } }
  | { action: 'stop_typing';  payload: { chatId: string; senderId: string; chatType: string } }
  | { action: 'message_delivered_ack'; payload: { messageId: string } }
  | { action: 'messages_read'; payload: { messageIds: string[] } }
  | { action: 'group_created'; payload: { groupId: string; creatorId: string; groupName?: string } }
  | { action: 'user_left_group'; payload: { groupId: string; userId: string } }
  | { action: 'you_were_removed'; payload: { groupId: string; userId: string } }
  | { action: 'user_role_changed'; payload: { groupId: string; userId: string; newRole: string } };

// --- Types for Server -> Client events ---
type IncomingEvent =
  | { type: 'presence_update'; payload: { userId: string; status: 'online' | 'offline'; lastSeen?: number } }
  | { type: 'one_to_one_message_new'; payload: ChatMessage & { chatId: string } }
  | { type: 'group_message_new'; payload: { groupId: string; message: ChatMessage } }
  | { type: 'one_to_one_message_edited'; payload: { chatId: string; senderId: string; message: string; messageId: string } }
  | { type: 'group_message_edited'; payload: { groupId: string; message: ChatMessage } }
  | { type: 'one_to_one_message_deleted'; payload: { chatId: string; messageId: string } }
  | { type: 'group_message_deleted'; payload: { groupId: string; message: ChatMessage } }
  | { type: 'typing'; payload: { chatId: string; senderId: string; chatType: string } }
  | { type: 'stop_typing'; payload: { chatId: string; senderId: string; chatType: string } }
  | { type: 'message_status_update'; payload: { messageId: string; status: 'delivered' | 'read' } }
  | { type: 'message_status_update_to_receiver'; payload: { messageId: string; status: 'delivered' | 'read' } }
  | { type: 'message_deleted'; payload: { messageId: string; chatId: string; isGroup: boolean; deleteForEveryone: boolean } }
  | { type: 'message_edited'; payload: { messageId: string; newContent: string; chatId: string; isGroup: boolean } }
  | { type: 'message_replied'; payload: { messageId: string; parentMessageId: string; chatId: string; isGroup: boolean } }
  
  | { type: string; payload: any };


type WSContextType = {
  send: (msg: OutgoingAction) => void;
  state: ReadyState;
};

const WebSocketContext = createContext<WSContextType | null>(null);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useAppDispatch();
  const tokenInfo = useAppSelector(selectCurrentToken);
  const user = useAppSelector(selectCurrentUser);
  const token = tokenInfo?.idToken;
  const userId = user?.id;

  const {
    sendJsonMessage,
    lastJsonMessage,
    readyState,
  } = useWebSocket(import.meta.env.VITE_WS_URL!, {
    share: true,
    shouldReconnect: () => true,
    queryParams: { token: token || '' },
    onOpen: () => console.log('WebSocket connection established.'),
    onClose: () => console.log('WebSocket connection closed.'),
  });

  useEffect(() => {
    if (!lastJsonMessage || !userId) return;
    const event = lastJsonMessage as IncomingEvent;

    switch (event.type) {
      case 'one_to_one_message_new':
        const oneToOneThreadId = getOtherIdFromHashPair(userId, event.payload.chatId);
        dispatch(appendMessageToThread({ threadId: oneToOneThreadId, message: event.payload }));
        
        // Update RTK Query cache directly (optimistic update)
        dispatch(
          messagingApi.util.updateQueryData(
            'getChatSummaries',
            { sender: userId },
            (draft) => {
              const summaryIndex = draft.result?.findIndex(item => 
                ('partner' in item ? item.partner : item.groupId) === String(oneToOneThreadId)
              );
              
              if (summaryIndex !== undefined && summaryIndex !== -1 && draft.result) {
                const summary = draft.result[summaryIndex];
                summary.lastMessage = event.payload.message;
                summary.lastMessageTimestamp = event.payload.timestamp;
                
                summary.unreadCount = (summary.unreadCount || 0) + 1;

                const updatedSummary = draft.result.splice(summaryIndex, 1)[0];
                draft.result.unshift(updatedSummary);
              }
            }
          )
        );
        
        console.log("one to one message new", event.payload);
        
        // Send delivery acknowledgment
        sendJsonMessage({
          action: 'message_delivered_ack',
          payload: { messageId: event.payload.messageId }
        });
        break;
      case 'group_message_new':
        dispatch(appendMessageToThread({ threadId: event.payload.groupId, message: event.payload.message }));
        
        // Update RTK Query cache directly (optimistic update)
        dispatch(
          messagingApi.util.updateQueryData(
            'getChatSummaries',
            { sender: userId },
            (draft) => {
              const summaryIndex = draft.result?.findIndex(item => 
                ('partner' in item ? item.partner : item.groupId) === String(event.payload.groupId)
              );
              
              if (summaryIndex !== undefined && summaryIndex !== -1 && draft.result) {
                const summary = draft.result[summaryIndex];
                summary.lastMessage = event.payload.message.message;
                summary.lastMessageTimestamp = event.payload.message.timestamp;
                
                
                summary.unreadCount = (summary.unreadCount || 0) + 1;
                
                
                // Move to top (most recent)
                const updatedSummary = draft.result.splice(summaryIndex, 1)[0];
                draft.result.unshift(updatedSummary);
              }
            }
          )
        );
        
        console.log("group message new", event.payload);
        break;
      case 'typing':
        event.payload = {
          chatId: event.payload.senderId ,
          senderId: event.payload.senderId,
          chatType: event.payload.chatType,
        }
        dispatch(userTyping(event.payload));
      
        console.log("typing", event.payload);
        break;
      case 'stop_typing':
        event.payload = {
          chatId: event.payload.senderId ,
          senderId: event.payload.senderId,
          chatType: event.payload.chatType,
        }
        
        dispatch(stopTyping(event.payload));
        console.log("stop typing", event.payload);
        
        break;
      case 'message_status_update':
        dispatch(updateMessageStatus({ messageId: stripPrefixWithHash(event.payload.messageId, 'MESSAGE'), status: event.payload.status, threadId: event.payload.isGroup ? event.payload.chatId : getOtherIdFromHashPair(stripPrefixWithHash(userId, 'USER'), event.payload.chatId) }));
        console.log("message status update", event.payload);
        break;
      case 'message_status_update_to_receiver':
        dispatch(updateMessageStatusToReceiver({ messageId: stripPrefixWithHash(event.payload.messageId, 'MESSAGE'), status: event.payload.status, threadId: event.payload.isGroup ? event.payload.chatId : getOtherIdFromHashPair(stripPrefixWithHash(userId, 'USER'), event.payload.chatId) }));
        console.log("message status update to receiver", event.payload);
        break;
      case 'one_to_one_message_edited':
        const oneToOneEditThreadId = getOtherIdFromHashPair(userId, event.payload.chatId);
        dispatch(editMessage({ 
          messageId: event.payload.messageId, 
          newContent: event.payload.message,
          threadId: oneToOneEditThreadId
        }));
        console.log("one to one message edited", event.payload);
        break;
      case 'group_message_edited':
        dispatch(editMessage({ 
          messageId: event.payload.message.messageId, 
          newContent: event.payload.message.message,
          threadId: event.payload.groupId
        }));
        console.log("group message edited", event.payload);
        break;
      case 'one_to_one_message_deleted':
        const oneToOneDeleteThreadId = getOtherIdFromHashPair(userId, event.payload.chatId);
        if (event.payload.isDeletedForEveryone) {
          dispatch(deleteMessage({ 
            senderId: userId,
            messageId: event.payload.messageId, 
            threadId: oneToOneDeleteThreadId,
            deleteForEveryone: true 
          }));
        } 
        console.log("one to one message deleted", event.payload);
        break;
      case 'group_message_deleted':
        dispatch(deleteMessage({ 
          senderId: userId,
          messageId: event.payload.message.messageId, 
          threadId: event.payload.groupId,
          deleteForEveryone: true 
        }));
        console.log("group message deleted", event.payload);
        break;
      case 'message_deleted':
        const deleteThreadId = event.payload.isGroup ? event.payload.chatId : getOtherIdFromHashPair(stripPrefixWithHash(userId, 'USER'), event.payload.chatId);
        dispatch(deleteMessage({ 
          senderId: userId,
          messageId: stripPrefixWithHash(event.payload.messageId, 'MESSAGE'), 
          threadId: deleteThreadId,
          deleteForEveryone: event.payload.deleteForEveryone 
        }));
        console.log("message deleted", event.payload);
        break;
      case 'message_edited':
        const editThreadId = event.payload.isGroup ? event.payload.chatId : getOtherIdFromHashPair(stripPrefixWithHash(userId, 'USER'), event.payload.chatId);
        dispatch(editMessage({ 
          messageId: stripPrefixWithHash(event.payload.messageId, 'MESSAGE'), 
          newContent: event.payload.newContent,
          threadId: editThreadId
        }));
        console.log("message edited", event.payload);
        break;
      case 'message_replied':
        // For replies, we need to update the message with the repliedTo field
        // This will be handled by the appendMessageToThread when the new message arrives
        console.log("message replied", event.payload);
        break;
      default:
        console.warn(`Unhandled WebSocket event type: ${event.type}`);
    }
  }, [lastJsonMessage, dispatch, userId, sendJsonMessage]);

  const value = useMemo<WSContextType>(
    () => ({
      send: sendJsonMessage,
      state: readyState,
    }),
    [sendJsonMessage, readyState],
  );

  return <WebSocketContext.Provider value={value}>{children}</WebSocketContext.Provider>;
};

// This is the hook that components will use
export const useSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a WebSocketProvider');
  }
  return context;
};