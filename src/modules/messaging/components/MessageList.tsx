import MessageListItem from './MessageListItem';
import type { MessageListItemProps } from './MessageListItem';

interface MessageListProps {
  threads: MessageListItemProps[];
}

const MessageList: React.FC<MessageListProps> = ({ threads }) => {
  if (!threads || threads.length === 0) {
    return <div className="text-center text-muted-foreground mt-20 font-sans">No messages yet.</div>;
  }
  return (
    <div className="divide-y divide-border font-sans">
      {threads.map((thread, idx) => (
        <MessageListItem key={thread.id ?? idx} {...thread} />
      ))}
    </div>
  );
};

export default MessageList;