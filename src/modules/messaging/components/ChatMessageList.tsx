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
  initialScrollToMessageId?: string;
}

const ChatMessageList: React.FC<ChatMessageListProps> = ({ chatMessages, isChatWindow, onLoadMore, hasMore, isLoading = false, threadId, threadType = 'one-on-one', isEditing = false, isReplying = false, initialScrollToMessageId }) => {
  console.log('threadId', threadId);
  const scrollContainerId = `scrollableDiv-${threadId}`;
  const hasJumpedRef = React.useRef(false);

  // One-time jump to the first unread message when provided
  React.useEffect(() => {
    if (!initialScrollToMessageId || hasJumpedRef.current) return;
    const el = document.querySelector(`[data-message-id="${initialScrollToMessageId}"]`);
    if (el instanceof HTMLElement) {
      try {
        el.scrollIntoView({ block: 'center' });
        hasJumpedRef.current = true;
      } catch (_) {}
      return;
    }
    // If the element is not yet in DOM (pagination not loaded yet), keep trying briefly
    const attemptsEndAt = Date.now() + 1200; // up to ~1.2s
    const interval = setInterval(() => {
      if (hasJumpedRef.current || Date.now() > attemptsEndAt) {
        clearInterval(interval);
        return;
      }
      const elTry = document.querySelector(`[data-message-id="${initialScrollToMessageId}"]`);
      if (elTry instanceof HTMLElement) {
        try {
          elTry.scrollIntoView({ block: 'center' });
          hasJumpedRef.current = true;
        } catch (_) {}
        clearInterval(interval);
      }
    }, 150);
    return () => clearInterval(interval);
  }, [initialScrollToMessageId]);

  return (
    <div 
      id={scrollContainerId}
      className={`relative flex w-full flex-col-reverse gap-2 h-full overflow-y-auto px-2 py-4 transition-opacity duration-200 ${(isEditing || isReplying) ? 'opacity-60 pointer-events-none' : ''}`} 
      // style={{ scrollbarWidth: 'none' }}
    >
      <InfiniteScroll
        dataLength={chatMessages.length} 
        next={onLoadMore!}
        style={{ display: 'flex', flexDirection: 'column-reverse', minHeight: '20rem', overflowY: 'hidden' }}
        inverse={true}
        hasMore={hasMore!}
        loader={isLoading ? <div className="text-center text-muted-foreground py-2">Loading...</div> : null}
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
        {/* Stable anchor for jumping to latest message */}
        <div id={`latest-anchor-${threadId}`} />
        </div>
      </InfiniteScroll>

    </div>
  );
};

export default ChatMessageList; 