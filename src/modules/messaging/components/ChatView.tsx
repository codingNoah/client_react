import ChatViewHeader from "@/modules/messaging/components/ChatViewHeader";
import ChatInput from "@/modules/messaging/components/ChatInput";
import type { Thread } from "./MessageListItem";
import { useSelector, useDispatch } from "react-redux";
import { appendMessageToThread } from "@/redux/api/messaging/messagingSlice";
import { minimizeMobileChat } from "@/redux/api/messaging/messagingSlice";
import ChatMessageList from "@/modules/messaging/components/ChatMessageList";
import type { RootState } from "@/redux/store";
import type { ChatMessage } from "@/modules/messaging/types/chatMessage";
import React, { useRef, useEffect } from "react";
import {
  useGetOneToOneChatsQuery,
  useSendOneToOneMessageMutation,
  useGetGroupMessagesQuery,
  useSendGroupMessageMutation,
} from "@/redux/api/messaging/messagingApi";

interface ChatViewProps {
  thread: Thread;
  onBack: () => void;
  isMobile: boolean;
  onMinimize?: () => void;
  isChatWindow: boolean;
}

const ChatView: React.FC<ChatViewProps> = ({
  thread,
  onBack,
  isMobile,
  onMinimize,
  isChatWindow,
}) => {
  const dispatch = useDispatch();

  // Get the up-to-date thread from Redux (by id)
  const reduxThread = useSelector((state: RootState) => {
    if (isMobile) {
      return state.messaging.activeMobileChat;
    } else {
      return state.messaging.openChats.find((c) => c.thread.id === thread.id)
        ?.thread;
    }
  });
  const messages = reduxThread?.messages || [];

  // Determine which hooks to use based on thread type
  let data, isLoading;
  let sendMessageMutation: any;
  if (thread.type === "one-on-one") {
    // @ts-ignore
    ({ data, isLoading } = useGetOneToOneChatsQuery({
      recipientId: thread.id,
      limit: 50,
    }) || {});
    [sendMessageMutation] = useSendOneToOneMessageMutation();
  } else if (thread.type === "general") {
    // @ts-ignore
    ({ data, isLoading } = useGetGroupMessagesQuery({
      groupId: thread.id,
    }) || {});
    [sendMessageMutation] = useSendGroupMessageMutation();
  }

  // Optionally, you could use the fetched data to update the messages in Redux here

  const handleSendMessage = async (text: string) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      senderId: "me",
      message: text,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      status: "pending",
    };
    dispatch(
      appendMessageToThread({ threadId: thread.id!, message: newMessage }),
    );
  };

  // Ref and effect to focus ChatInput when chat opens or thread changes
  const chatInputRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (chatInputRef.current) {
      chatInputRef.current.focus();
    }
  }, [thread?.id]);

  return (
    <div className="bg-card flex h-full w-full flex-col rounded-tl-[1rem] rounded-tr-[1rem]">
      {/* Header */}
      <ChatViewHeader
        thread={thread}
        isMobile={isMobile}
        onBack={onBack}
        onMinimize={isMobile ? () => dispatch(minimizeMobileChat()) : onMinimize}
      />
      {/* Chat messages */}
      <div className="message-list-scrollable flex-1 min-h-0 overflow-y-auto">
        {isLoading && <div className="text-muted-foreground text-center py-2">Loading...</div>}
        <ChatMessageList isChatWindow={isChatWindow} chatMessages={data?.messages || []} />
      </div>
      {/* Input area */}
      <div className="px-3 py-2">
        <ChatInput ref={chatInputRef} onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
};

export default ChatView;
