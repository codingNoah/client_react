import MessageListItem from "./MessageListItem";
import InfiniteScroll from 'react-infinite-scroll-component';
import type { MessageListItemProps } from "./MessageListItem";

interface MessageListProps {
  threads: MessageListItemProps[];
  onThreadClick?: (thread: MessageListItemProps) => void;
  fetchMoreData: () => void;
  hasMore: boolean;
  isLoading: boolean;
}

const MessageList: React.FC<MessageListProps> = ({
  threads,
  onThreadClick,
  fetchMoreData,
  hasMore,
  isLoading,
}) => {
  return (
    <div
        id="scrollable-chat-list"
        className="overflow-y-auto pb-4 md:h-[53.3125rem]"
        style={{ scrollbarWidth: "none" }}
      >
      <InfiniteScroll
        dataLength={threads.length}
        next={fetchMoreData}
        hasMore={hasMore}
        loader={<div className="text-muted-foreground text-center py-2">Loading more...</div>}
        endMessage={<div className="text-muted-foreground text-center py-2">No more threads</div>}
        scrollableTarget="scrollable-chat-list"
        scrollThreshold={0.8}
      >
        
          {isLoading ? (
            <div className="text-muted-foreground mt-20 text-center">Loading threads...</div>
          ) : threads.length === 0 ? (
            <div className="text-muted-foreground mt-20 text-center">No threads found</div>
          ) : (
            <div className="divide-border divide-y">
              {threads.map((thread, idx) => (
                <MessageListItem
                  key={thread.id ?? idx}
                  {...thread}
                  onClick={onThreadClick ? () => onThreadClick(thread) : undefined}
                />
              ))}
            </div>
          )}
        
      </InfiniteScroll>
    </div>
  );
};

export default MessageList;
