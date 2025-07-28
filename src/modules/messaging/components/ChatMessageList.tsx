import React from 'react';
import type { ChatMessage } from '../types/chatMessage';
import ChatMessageItem from '@/modules/messaging/components/ChatMessageItem';

interface ChatMessageListProps {
  chatMessages: ChatMessage[];
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoading?: boolean;
  isChatWindow: boolean;
}

const ChatMessageList: React.FC<ChatMessageListProps> = ({ chatMessages, isChatWindow, onLoadMore, hasMore, isLoading }) => {

  const sortedMessages = React.useMemo(() => {
    return [...chatMessages].sort((a, b) => b.timestamp - a.timestamp);
  }, [chatMessages]);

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
      {sortedMessages.map((msg, idx) => (
        <ChatMessageItem
          key={msg.messageId}
          chatMessage={msg}
          isChatWindow={isChatWindow}
          previousSenderId={idx < sortedMessages.length - 1 ? sortedMessages[idx + 1].senderId : undefined}
        />
      ))}
    </div>
  );
};

export default ChatMessageList; 