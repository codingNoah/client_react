import React, { createContext, useContext, useMemo, useEffect } from 'react';
import useWebSocket, { ReadyState } from 'react-use-websocket';
import { useAppDispatch } from '@/redux/hook';
import {
  appendMessageToThread,
  updateMessageStatus,
  userTyping,
  stopTyping,
} from '@/redux/api/messaging/messagingSlice';
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';
import { getOtherIdFromHashPair } from '@/lib/utils';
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
  | { type: 'typing'; payload: { chatId: string; senderId: string; chatType: string } }
  | { type: 'stop_typing'; payload: { chatId: string; senderId: string; chatType: string } }
  | { type: 'message_status_update'; payload: { messageId: string; status: 'delivered' | 'read' } }
  // Add other incoming event types here as needed
  | { type: string; payload: any };


type WSContextType = {
  send: (msg: OutgoingAction) => void;
  state: ReadyState;
};

const WebSocketContext = createContext<WSContextType | null>(null);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useAppDispatch();
//   const token = useAppSelector((state) => state.auth.token);
//  for testing purposes. 
    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxNzhlY2QyOS03Yzk0LTRlYzgtYmM1Ny0yMDJmYjgwNTljZGYiLCJpYXQiOjE3NTMzNzY0OTZ9.H1E5A4sOEmC6SLCtSRrfynhqXQGJTrpp4iQ6fGwGXug"
    const TEST_USER_ID = "178ecd29-7c94-4ec8-bc57-202fb8059cdf";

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
    if (!lastJsonMessage) return;
    const event = lastJsonMessage as IncomingEvent;

    switch (event.type) {
      case 'one_to_one_message_new':
        dispatch(appendMessageToThread({ threadId: getOtherIdFromHashPair(TEST_USER_ID, event.payload.chatId), message: event.payload }));
        console.log("one to one message new", event.payload);
        break;
      case 'group_message_new':
        dispatch(appendMessageToThread({ threadId: event.payload.groupId, message: event.payload.message }));
        console.log("group message new", event.payload);
        break;
      case 'typing':
        dispatch(userTyping(event.payload));
        break;
      case 'stop_typing':
        dispatch(stopTyping(event.payload));
        break;
      case 'message_status_update':
        dispatch(updateMessageStatus(event.payload));
        break;
      default:
        console.warn(`Unhandled WebSocket event type: ${event.type}`);
    }
  }, [lastJsonMessage, dispatch]);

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