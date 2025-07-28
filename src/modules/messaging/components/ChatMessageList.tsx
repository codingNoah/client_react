import React from 'react';
import type { ChatMessage } from '../types/chatMessage';
import ChatMessageItem from '@/modules/messaging/components/ChatMessageItem';

interface ChatMessageListProps {
  chatMessages: ChatMessage[];
  onLoadMore?: () => void; // For pagination/infinite scroll
  hasMore?: boolean;
  isLoading?: boolean;
  isChatWindow: boolean;
}

const ChatMessageList: React.FC<ChatMessageListProps> = ({ chatMessages, isChatWindow, onLoadMore, hasMore, isLoading }) => {
  // Placeholder for infinite scroll logic
  // I can use a library or custom logic here
  console.log(chatMessages);
  return (
    <div className="flex w-full flex-col-reverse gap-2 overflow-y-auto h-full px-2 py-4" style={{ scrollbarWidth: 'none' }}>
      {isLoading && <div className="text-center text-muted-foreground py-2">Loading...</div>}
      {hasMore && (
        <button
          className="mx-auto mb-2 px-4 py-1 rounded bg-accent text-accent-foreground text-xs"
          onClick={onLoadMore}
        >
          Load more
        </button>
      )}
      {chatMessages.map((msg, idx) => (
        <ChatMessageItem
          key={msg.id}
          chatMessage={msg}
          isChatWindow={isChatWindow}
          previousSenderId={idx < chatMessages.length - 1 ? chatMessages[idx + 1].senderId : undefined}
        />
      ))}
    </div>
  );
};

export default ChatMessageList; 