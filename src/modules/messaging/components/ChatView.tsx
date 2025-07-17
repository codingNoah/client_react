import ChatViewHeader from './ChatViewHeader';
import type { Thread } from './MessageListItem';

interface ChatViewProps {
  thread: Thread;
  onBack: () => void;
  isMobile: boolean;
  onMinimize?: () => void;
}

const ChatView: React.FC<ChatViewProps> = ({ thread, onBack, isMobile, onMinimize }) => {
  if (!thread) return null;
  return (
    <div className="flex flex-col rounded-tr-[1rem] rounded-tl-[1rem] h-full w-full bg-card">
      {/* Header */}
      <ChatViewHeader thread={thread} isMobile={isMobile} onBack={onBack} onMinimize={onMinimize} />
      {/* Chat content placeholder */}
      <div className="flex-1 flex flex-col justify-center items-center text-muted-foreground">
        <span>Chat view for <b>{thread.names}</b> (implement messages here)</span>
      </div>
      {/* Input area placeholder */}
      <div className="p-4 border-t border-border bg-card">
        <input className="w-full rounded-lg border border-border px-3 py-2" placeholder="Type a message..." />
      </div>
    </div>
  );
};

export default ChatView;