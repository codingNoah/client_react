import UserProfileCluster from "@/components/shared/UserProfileCluster";
import type { Thread } from "./MessageListItem";

interface ChatViewProps {
  thread: Thread;
  onBack: () => void;
  isMobile: boolean;
  onMinimize?: () => void;
  minimized?: boolean;
}

const ChatView: React.FC<ChatViewProps> = ({
  thread,
  onBack,
  isMobile,
  onMinimize,
  minimized,
}) => {
  if (!thread) return null;
  return (
    <div className="bg-card flex h-full w-full flex-col rounded-tl-[1rem] rounded-tr-[1rem]">
      {/* Header */}
      <div className="border-border bg-card flex items-center justify-between rounded-tl-[1rem] rounded-tr-[1rem] border-b px-4 py-3">
        <div className="flex items-center gap-2">
          {/* Back button for mobile */}
          {isMobile && (
            <button
              onClick={onBack}
              className="hover:bg-accent mr-2 rounded p-1"
            >
              <svg
                width="1.5rem"
                height="1.5rem"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}
          {/* Avatar and name */}
          <UserProfileCluster
            avatars={thread.avatars}
            totalCount={thread.avatars.length}
            size={32}
          />
          <span className="ml-2 text-base font-semibold">{thread.names}</span>
        </div>
        {/* Controls for desktop */}
        {!isMobile && (
          <div className="flex items-center gap-1">
            {onMinimize && (
              <button
                onClick={onMinimize}
                className="hover:bg-accent rounded p-1"
                aria-label={minimized ? "Restore" : "Minimize"}
              >
                {minimized ? (
                  <svg
                    width="1.25rem"
                    height="1.25rem"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  </svg>
                ) : (
                  <svg
                    width="1.25rem"
                    height="1.25rem"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <rect x="6" y="18" width="12" height="2" rx="1" />
                  </svg>
                )}
              </button>
            )}
            <button
              onClick={onBack}
              className="hover:bg-accent rounded p-1"
              aria-label="Close"
            >
              <svg
                width="1.25rem"
                height="1.25rem"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}
      </div>
      {/* Chat content placeholder */}
      <div className="text-muted-foreground flex flex-1 flex-col items-center justify-center">
        <span>
          Chat view for <b>{thread.names}</b> (implement messages here)
        </span>
      </div>
      {/* Input area placeholder */}
      <div className="border-border bg-card border-t p-4">
        <input
          className="border-border w-full rounded-lg border px-3 py-2"
          placeholder="Type a message..."
        />
      </div>
    </div>
  );
};

export default ChatView;
