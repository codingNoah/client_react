import React from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import type { ChatMessage } from '../types/chatMessage';
import ChatMessageItem from '@/modules/messaging/components/ChatMessageItem';
import TypingMessageIndicator from '@/modules/messaging/components/TypingMessageIndicator';

interface ChatMessageListProps {
  chatMessages: ChatMessage[];
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoading?: boolean;
  isChatWindow: boolean;
  threadId: string;
  threadType?: 'one-on-one' | 'general' | 'property';
  isEditing?: boolean;
  isReplying?: boolean;
}

const ChatMessageList: React.FC<ChatMessageListProps> = ({ chatMessages, isChatWindow, onLoadMore, hasMore, isLoading = false, threadId, threadType = 'one-on-one', isEditing = false, isReplying = false }) => {
  console.log('threadId', threadId);
  const scrollContainerId = `scrollableDiv-${threadId}`;
  return (
    <div 
      id={scrollContainerId}
      className={`flex w-full flex-col-reverse gap-2 h-full overflow-y-auto px-2 py-4 transition-opacity duration-200 ${(isEditing || isReplying) ? 'opacity-60 pointer-events-none' : ''}`} 
      // style={{ scrollbarWidth: 'none' }}
    >
      <InfiniteScroll
        dataLength={chatMessages.length} 
        next={onLoadMore!}
        style={{ display: 'flex', flexDirection: 'column-reverse', minHeight: '20rem', overflowY: 'hidden' }}
        inverse={true}
        hasMore={hasMore!}
        loader={<div className="text-center text-muted-foreground py-2">Loading...</div>}
        scrollableTarget={scrollContainerId}
        endMessage={
          <p className="text-center text-xs text-muted-foreground py-4">
            <b>You've reached the beginning of the conversation.</b>
          </p>
        }
      >
        <div className='flex flex-col gap-2'>
          {chatMessages.map((msg, idx) => (
            <ChatMessageItem
              key={msg.messageId}
              chatMessage={msg}
              isChatWindow={isChatWindow}
              previousSenderId={idx > 0 ? chatMessages[idx - 1].senderId : undefined}
              threadId={threadId}
              threadType={threadType}
            />
          ))}

        {/* Typing indicator (shows at the bottom) */}
        <TypingMessageIndicator chatId={threadId} />
        </div>
      </InfiniteScroll>
    </div>
  );
};

export default ChatMessageList; 