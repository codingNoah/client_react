import MessageListItem from "./MessageListItem";
import InfiniteScroll from 'react-infinite-scroll-component';
import type { MessageListItemProps } from "./MessageListItem";
import { useIsMobile } from "@/hooks/use-mobile";

interface MessageListProps {
  threads: MessageListItemProps[];
  onThreadClick?: (thread: MessageListItemProps) => void;
  fetchMoreData: () => void;
  hasMore: boolean;
  isLoading: boolean;
  isError: boolean;
  selectedThreadId?: string | number;
}

const MessageList: React.FC<MessageListProps> = ({
  threads,
  onThreadClick,
  fetchMoreData,
  hasMore,
  isLoading,
  isError,
  selectedThreadId,
}) => {
  // Fix for mobile scroll: use min-h-0 on flex parent, and avoid h-full on mobile
  // h-[45rem] for desktop, min-h-0 and flex-1 for mobile
  const isMobile = useIsMobile();
  return (
    <div
      id="scrollable-chat-list"
      className="overflow-y-auto pb-4 md:h-[45rem]"
      style={{ scrollbarWidth: "none", height: isMobile ? "calc(100vh - 10rem)" : "" }}
    >
      <InfiniteScroll
        dataLength={threads.length}
        next={fetchMoreData}
        hasMore={hasMore && !isError}
        loader={
          threads.length !== 0 ? (
            <div className="text-muted-foreground text-center py-2">Loading...</div>
          ) : null
        }
        endMessage={
          isError || threads.length === 0 ? (
            <div className="text-destructive text-center py-2"></div>
          ) : (
            <div className="text-muted-foreground text-center py-2">No more threads</div>
          )
        }
        scrollableTarget="scrollable-chat-list"
        scrollThreshold={0.8}
      >
        {isError ? (
          <div className="text-destructive mt-20 text-center">Failed to load threads.</div>
        ) : isLoading ? (
          <div className="text-muted-foreground mt-20 text-center">Loading...</div>
        ) : threads.length === 0 ? (
          <div className="text-muted-foreground mt-20 text-center">No threads found</div>
        ) : (
          <div className="divide-border divide-y">
            {threads.map((thread, idx) => (
              <MessageListItem
                key={thread.id ? `thread-${thread.id}` : `thread-idx-${idx}`}
                {...thread}
                onClick={onThreadClick ? () => onThreadClick(thread) : undefined}
                selected={selectedThreadId === thread.id}
              />
            ))}
          </div>
        )}
      </InfiniteScroll>
    </div>
  );
};

export default MessageList;
