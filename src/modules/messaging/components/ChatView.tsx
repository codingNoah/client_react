import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ChatViewHeader from "@/modules/messaging/components/ChatViewHeader";
import ChatInput from "@/modules/messaging/components/ChatInput";
import { nanoid } from '@reduxjs/toolkit';
import ChatMessageList from "@/modules/messaging/components/ChatMessageList";
import { useGetOneToOneChatsQuery, useSendOneToOneMessageMutation } from "@/redux/api/messaging/messagingApi";
import { appendMessageToThread, setMessagesForThread, clearMessagesForThread } from "@/redux/api/messaging/messagingSlice";
import type { RootState } from "@/redux/store";
import type { Thread } from "@/modules/messaging/types/thread";
import type { ChatMessage } from "@/modules/messaging/types/chatMessage";

interface ChatViewProps {
  thread: Thread;
  onBack: () => void;
  isMobile: boolean;
  onMinimize?: () => void;
  isChatWindow: boolean;
}

const ChatView: React.FC<ChatViewProps> = ({ thread, onBack, isMobile, onMinimize, isChatWindow }) => {
  const dispatch = useDispatch();

  // 1. Fetch historical messages from the API
  //    (Assuming one-on-one for this example)
  const { data: apiResponse, isLoading } = useGetOneToOneChatsQuery({
    recipientId: thread.id,
    limit: 50, // or manage this with pagination state
  });

  // 2. When API data arrives, dispatch it to the Redux store.
  useEffect(() => {
    if (apiResponse?.messages) {
      dispatch(setMessagesForThread({ threadId: thread.id, messages: apiResponse.messages }));
    }

    // Optional: Clear messages when the chat view is unmounted
    return () => {
      dispatch(clearMessagesForThread({ threadId: thread.id }));
    };
  }, [apiResponse, thread.id, dispatch]);

  // 3. Select the messages for the current thread from the Redux store.
  //    This is now the single source of truth for the UI.
  const messages = useSelector((state: RootState) => {
    // Check desktop chats first
    const openChat = state.messaging.openChats.find(c => c.thread.id === thread.id);
    if (openChat) {
      return openChat.thread.messages ?? [];
    }

    // Then, check the active mobile chat
    const mobileChat = state.messaging.activeMobileChat;
    if (mobileChat && mobileChat.id === thread.id) {
      return mobileChat.messages ?? [];
    }
    
    return []; // Fallback to an empty array
  });

  // 4. Handle sending new messages (optimistic update)
  const [sendMessageMutation] = useSendOneToOneMessageMutation();
  const handleSendMessage = async (text: string) => {
    const newMessage: ChatMessage = {
      chatId: thread.id,
      senderId: "me",
      messageId: nanoid(),
      recipientId: thread.id,
      message: text,
      timestamp: new Date().getTime(),
      status: "pending",
    };
    // This correctly dispatches to Redux for an instant UI update.
    dispatch(appendMessageToThread({ threadId: thread.id, message: newMessage }));
    // Then sends to the server
    await sendMessageMutation({ recipientId: thread.id, message: text });
  };
  
  const chatInputRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    chatInputRef.current?.focus();
  }, [thread?.id]);

  return (
    <div className="bg-card flex h-full w-full flex-col rounded-tl-[1rem] rounded-tr-[1rem]">
      <ChatViewHeader
        thread={thread}
        isMobile={isMobile}
        onBack={onBack}
        onMinimize={onMinimize}
      />
      <div className="message-list-scrollable flex-1 min-h-0 overflow-y-auto">
        {/* 5. Pass the Redux-managed messages to the list component */}
        <ChatMessageList
          isChatWindow={isChatWindow}
          chatMessages={messages}
          isLoading={isLoading && messages.length === 0}
          // hasMore and onLoadMore can be wired up to fetch next page from API
        />
      </div>
      <div className="px-3 py-2">
        <ChatInput ref={chatInputRef} onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
};

export default ChatView;
