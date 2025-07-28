import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ChatViewHeader from "@/modules/messaging/components/ChatViewHeader";
import ChatInput from "@/modules/messaging/components/ChatInput";
import { nanoid } from '@reduxjs/toolkit';
import ChatMessageList from "@/modules/messaging/components/ChatMessageList";
import { useGetOneToOneChatsQuery, useSendOneToOneMessageMutation, useGetGroupMessagesQuery, useSendGroupMessageMutation } from "@/redux/api/messaging/messagingApi";
import { appendMessageToThread, setMessagesForThread, clearMessagesForThread } from "@/redux/api/messaging/messagingSlice";
import type { RootState } from "@/redux/store";
import type { Thread } from "@/modules/messaging/types/thread";
import type { ChatMessage } from "@/modules/messaging/types/chatMessage";
import { getOtherIdFromHashPair } from "@/lib/utils";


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

  const { data: apiResponse, isLoading } = thread.type === "one-on-one" ? useGetOneToOneChatsQuery({
    recipientId: thread.id,
    limit: 50, 
  }) : useGetGroupMessagesQuery({
    groupId: thread.id,
  });


  useEffect(() => {
    if (apiResponse?.messages) {
      dispatch(setMessagesForThread({ threadId: thread.id, messages: apiResponse.messages }));
    }

    return () => {
      dispatch(clearMessagesForThread({ threadId: thread.id }));
    };
  }, [apiResponse, thread.id, dispatch]);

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
        <ChatMessageList
          isChatWindow={isChatWindow}
          chatMessages={messages}
          isLoading={isLoading && messages.length === 0}
        />
      </div>
      <div className="px-3 py-2">
        <ChatInput ref={chatInputRef} onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
};

export default ChatView;
