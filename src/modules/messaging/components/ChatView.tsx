import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ChatViewHeader from "@/modules/messaging/components/ChatViewHeader";
import ChatInput from "@/modules/messaging/components/ChatInput";
import { nanoid } from '@reduxjs/toolkit';
import ChatMessageList from "@/modules/messaging/components/ChatMessageList";
import { useLazyGetOneToOneChatsQuery, useSendOneToOneMessageMutation, useLazyGetGroupMessagesQuery, useSendGroupMessageMutation } from "@/redux/api/messaging/messagingApi";
import { appendMessageToThread, setMessagesForThread, clearMessagesForThread, prependMessages } from "@/redux/api/messaging/messagingSlice";
import type { RootState } from "@/redux/store";
import type { Thread } from "@/modules/messaging/types/thread";
import type { ChatMessage } from "@/modules/messaging/types/chatMessage";
import { getOtherIdFromHashPair } from "@/lib/utils";
import type { PaginatedMessages } from '@/redux/api/messaging/messagingApi';
import { transformMessageToChatMessage } from '@/lib/messageTransformer'; // <-- Import the transformer


interface ChatViewProps {
  thread: Thread;
  onBack: () => void;
  isMobile: boolean;
  onMinimize?: () => void;
  isChatWindow: boolean;
}

const ChatView: React.FC<ChatViewProps> = ({ thread, onBack, isMobile, onMinimize, isChatWindow }) => {
  const dispatch = useDispatch();
  const TEST_USER_ID = "178ecd29-7c94-4ec8-bc57-202fb8059cdf";


  const [cursor, setCursor] = useState<{ chatId: string; messageId: string } | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const [triggerGetMessages, { isFetching }] = thread.type === 'one-on-one' 
    ? useLazyGetOneToOneChatsQuery() 
    : useLazyGetGroupMessagesQuery();

  
  const loadMessages = useCallback(async (currentCursor: typeof cursor) => {
    if (isFetching || !hasMore) return;

    const queryArgs = {
      recipientId: thread.id, // Or groupId for groups
      groupId: thread.id,
      limit: 20,
      chatId: currentCursor?.chatId,
      messageId: currentCursor?.messageId,
    };
    
    try {
      const response = await triggerGetMessages(queryArgs as any).unwrap() as PaginatedMessages; 
      
      // --- Transform the raw messages before dispatching ---
      const rawMessages = response.messages || [];
      const transformedMessages = rawMessages.map(transformMessageToChatMessage);

      const nextCursor = response.lastEvaluatedKey || null;
      
      if (currentCursor) {
        dispatch(prependMessages({ threadId: thread.id, messages: transformedMessages }));
      } else {
        dispatch(setMessagesForThread({ threadId: thread.id, messages: transformedMessages }));
      }

      setCursor(nextCursor);
      setHasMore(!!nextCursor);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
      setHasMore(false);
    }
  }, [thread.id, thread.type, triggerGetMessages, dispatch, isFetching, hasMore]);
  
 
  useEffect(() => {
    loadMessages(null);
    return () => {
      dispatch(clearMessagesForThread({ threadId: thread.id }));
    };
  }, [thread.id]); 

  const messages = useSelector((state: RootState) => {
    const openChat = state.messaging.openChats.find(c => c.thread.id === thread.id);
    if (openChat) {
      return openChat.thread.messages ?? [];
    }

    const mobileChat = state.messaging.activeMobileChat;
    if (mobileChat && mobileChat.id === thread.id) {
      return mobileChat.messages ?? [];
    }
    
    return []; 
  });

  const [sendOneToOneMessageMutation] = useSendOneToOneMessageMutation();
  const [sendGroupMessageMutation] = useSendGroupMessageMutation();

 

  const handleSendMessage = async (text: string) => {
    const newMessage: ChatMessage = {
      chatId: thread.id,
      senderId: TEST_USER_ID,
      messageId: nanoid(),
      recipientId: thread.id,
      message: text,
      timestamp: new Date().getTime(),
      status: "pending",
    };
    dispatch(appendMessageToThread({ threadId: thread.id, message: newMessage }));
    if (thread.type === "one-on-one") {
      await sendOneToOneMessageMutation({ recipient: getOtherIdFromHashPair(TEST_USER_ID, thread.id), message: text });
      console.log("sent one to one message", getOtherIdFromHashPair(TEST_USER_ID, thread.id));
    } else {
      await sendGroupMessageMutation({ groupId: thread.id, content: text });
      console.log("sent group message", thread.id);
    }
  };
  
  const chatInputRef = React.useRef<HTMLTextAreaElement>(null);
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
      <div id="message-list-scrollable" className="flex-1 min-h-0 overflow-y-auto">
        <ChatMessageList
          isChatWindow={isChatWindow}
          chatMessages={messages}
          isLoading={isFetching}
          hasMore={hasMore}
          onLoadMore={() => loadMessages(cursor)}
        />
      </div>
      <div className="px-3 py-2">
        <ChatInput ref={chatInputRef} onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
};

export default ChatView;
