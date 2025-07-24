import MessageListItem from "./MessageListItem";
import type { MessageListItemProps } from "./MessageListItem";

interface MessageListProps {
  threads: MessageListItemProps[];
  onThreadClick?: (thread: MessageListItemProps) => void;
}

const MessageList: React.FC<MessageListProps> = ({
  threads,
  onThreadClick,
}) => {
  if (!threads || threads.length === 0) {
    return (
      <div className="text-muted-foreground mt-20 text-center">
        No messages yet.
      </div>
    );
  }
  return (
    <div className="divide-border divide-y">
      {threads.map((thread, idx) => (
        <MessageListItem
          key={thread.id ?? idx}
          {...thread}
          onClick={onThreadClick ? () => onThreadClick(thread) : undefined}
        />
      ))}
    </div>
  );
};

export default MessageList;
