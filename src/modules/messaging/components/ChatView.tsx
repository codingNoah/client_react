import UserProfileCluster from '@/components/shared/UserProfileCluster';
import type { Thread } from './MessageListItem';

interface ChatViewProps {
  thread: Thread;
  onBack: () => void;
  isMobile: boolean;
  onMinimize?: () => void;
  minimized?: boolean;
}

const ChatView: React.FC<ChatViewProps> = ({ thread, onBack, isMobile, onMinimize, minimized }) => {
  if (!thread) return null;
  return (
    <div className="flex flex-col rounded-tr-[1rem] rounded-tl-[1rem] h-full w-full bg-card">
      {/* Header */}
      <div className="flex items-center rounded-tr-[1rem] rounded-tl-[1rem] justify-between px-4 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          {/* Back button for mobile */}
          {isMobile && (
            <button onClick={onBack} className="mr-2 p-1 rounded hover:bg-accent">
              <svg width="1.5rem" height="1.5rem" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}
          {/* Avatar and name */}
          <UserProfileCluster avatars={thread.avatars} totalCount={thread.avatars.length} size={32} />
          <span className="font-semibold text-base ml-2">{thread.names}</span>
        </div>
        {/* Controls for desktop */}
        {!isMobile && (
          <div className="flex items-center gap-1">
            {onMinimize && (
              <button onClick={onMinimize} className="p-1 rounded hover:bg-accent" aria-label={minimized ? "Restore" : "Minimize"}>
                {minimized ? (
                  <svg width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  </svg>
                ) : (
                  <svg width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect x="6" y="18" width="12" height="2" rx="1" />
                  </svg>
                )}
              </button>
            )}
            <button onClick={onBack} className="p-1 rounded hover:bg-accent" aria-label="Close">
              <svg width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}
      </div>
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