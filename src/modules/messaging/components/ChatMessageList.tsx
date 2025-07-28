import React from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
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
    <div id="scrollableDiv" className="flex w-full flex-col-reverse gap-2 h-full overflow-y-auto px-2 py-4" style={{ scrollbarWidth: 'none' }}>
      <InfiniteScroll
        dataLength={sortedMessages.length}
        next={onLoadMore!}
        style={{ display: 'flex', flexDirection: 'column-reverse'  }}
        inverse={true}
        hasMore={hasMore!}
        loader={<div className="text-center text-muted-foreground py-2">Loading...</div>}
        scrollableTarget="scrollableDiv"
        endMessage={
          <p className="text-center text-xs text-muted-foreground py-4">
            <b>You've reached the beginning of the conversation.</b>
          </p>
        }
      >
        <div className='flex flex-col gap-2'> 
          {sortedMessages.map((msg, idx) => (
            <ChatMessageItem
              key={msg.messageId}
              chatMessage={msg}
              isChatWindow={isChatWindow}
              previousSenderId={idx < sortedMessages.length - 1 ? sortedMessages[idx + 1].senderId : undefined}
            />
          ))}
        </div>
      </InfiniteScroll>
    </div>
  );
};

export default ChatMessageList; 