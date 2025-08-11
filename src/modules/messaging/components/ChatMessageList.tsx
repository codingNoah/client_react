import React from 'react';
import { Virtuoso } from 'react-virtuoso';
import type { ChatMessage } from '../types/chatMessage';
import ChatMessageItem from '@/modules/messaging/components/ChatMessageItem';
import TypingMessageIndicator from '@/modules/messaging/components/TypingMessageIndicator';

interface ChatMessageListProps {
  chatMessages: ChatMessage[];
  isChatWindow: boolean;
  threadId: string;
  threadType?: 'one-on-one' | 'general' | 'property';
  isEditing?: boolean;
  isReplying?: boolean;
  initialScrollToMessageId?: string;
  // Bidirectional loading
  onLoadOlder?: () => void | Promise<void>;
  onLoadNewer?: () => void | Promise<void>;
  hasMoreOlder?: boolean;
  hasMoreNewer?: boolean;
  isLoadingOlder?: boolean;
  isLoadingNewer?: boolean;
  // Number of items that were just prepended at the top (to preserve scroll)
  lastPrependedCount?: number;
}

const ChatMessageList: React.FC<ChatMessageListProps> = ({ chatMessages, isChatWindow, threadId, threadType = 'one-on-one', isEditing = false, isReplying = false, initialScrollToMessageId, onLoadOlder, onLoadNewer, hasMoreOlder, hasMoreNewer, isLoadingOlder, isLoadingNewer, lastPrependedCount = 0 }) => {
  console.log('threadId', threadId);
  const scrollContainerId = `scrollableDiv-${threadId}`;
  const hasJumpedRef = React.useRef(false);
  const [firstItemIndex, setFirstItemIndex] = React.useState(() => 100000 - chatMessages.length);
  const prevLengthRef = React.useRef(chatMessages.length);
  const ignoreInitialEndRef = React.useRef(true);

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

  // Preserve scroll position when older messages are prepended
  React.useEffect(() => {
    if (lastPrependedCount > 0) {
      setFirstItemIndex((prev) => prev + lastPrependedCount);
    }
    prevLengthRef.current = chatMessages.length;
  }, [chatMessages.length, lastPrependedCount]);

  return (
    <div id={scrollContainerId} className={`relative flex w-full h-full transition-opacity duration-200 ${(isEditing || isReplying) ? 'opacity-60 pointer-events-none' : ''}`}>
      <Virtuoso
        style={{ width: '100%', height: '100%' }}
        data={chatMessages}
        firstItemIndex={firstItemIndex}
        initialTopMostItemIndex={chatMessages.length - 1}
        increaseViewportBy={{ top: 400, bottom: 400 }}
        overscan={200}
        startReached={() => {
          console.log("startReached");
          if (!chatMessages.length) return;
          if (hasMoreOlder && !isLoadingOlder) onLoadOlder?.();
        }}
        endReached={() => {
          console.log("endReached");
          if (!chatMessages.length) return;
          if (ignoreInitialEndRef.current) {
            ignoreInitialEndRef.current = false;
            return;
          }
          if (hasMoreNewer && !isLoadingNewer) onLoadNewer?.();
        }}
        itemContent={(index, item) => {
          const message = item as ChatMessage;
          const prev = index > 0 ? chatMessages[index - 1] : undefined;
          if (!message) return null;
          return (
            <div className="px-2 py-1">
              <ChatMessageItem
                key={message.messageId}
                chatMessage={message}
                isChatWindow={isChatWindow}
                previousSenderId={prev?.senderId}
                threadId={threadId}
                threadType={threadType}
              />
            </div>
          );
        }}
        components={{
          Header: () => (
            isLoadingOlder ? (
              <div className="px-2 text-center text-sm text-gray-500">Loading...</div>
            ) : null
          ),
          Footer: () => (
            <div className="px-2">
              {isLoadingNewer && (
                <div className='text-center text-sm text-gray-500'>Loading...</div>
              )}
              <TypingMessageIndicator chatId={threadId} />
              <div id={`latest-anchor-${threadId}`} />
            </div>
          ),
        }}
        computeItemKey={(_, item) => (item as ChatMessage).messageId}
      />
    </div>
  );
};

export default ChatMessageList; 