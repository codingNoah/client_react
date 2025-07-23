import React from "react";
import type { Thread } from "./MessageListItem";
import ChatView from "./ChatView";
import UserProfileCluster from "@/components/shared/UserProfileCluster";

interface ChatWindowProps {
  thread: Thread;
  onClose: () => void;
  onMinimize: () => void;
  onFocus: () => void;
  minimized?: boolean;
  zIndex?: number;
  index?: number; // Added index prop
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  thread,
  onClose,
  onMinimize,
  onFocus,
  minimized,
  zIndex,
  index = 0,
}) => {
  // Calculate horizontal position based on index - start from right edge
  const windowWidth = minimized ? 320 : 400; // Width of each window
  const spacing = 10; // Space between windows
  const rightPosition = 20 + index * (windowWidth + spacing); // Start 20px from right edge

  return (
    <div
      className={`bg-card border-border fixed bottom-4 flex flex-col rounded-tl-[1rem] rounded-tr-[1rem] border shadow-lg transition-all duration-200 ${minimized ? "h-[3.5rem] w-[20rem]" : "h-[30.25rem] w-[21.875rem]"} cursor-pointer`}
      style={{
        zIndex: zIndex || 100,
        right: `${rightPosition}px`,
        left: "auto",
        bottom: "-2px",
      }}
      onClick={onFocus}
    >
      {/* Chat content - no separate header, ChatView handles it */}
      {!minimized && (
        <div className="min-h-0 flex-1">
          <ChatView
            thread={thread}
            onBack={onClose}
            isMobile={false}
            onMinimize={onMinimize}
            minimized={minimized}
          />
        </div>
      )}
      {/* Minimized state - just show header */}
      {minimized && (
        <div className="border-border bg-card flex items-center justify-between rounded-t-xl border-b px-4 py-2">
          <div className="flex items-center gap-2">
            <UserProfileCluster
              avatars={thread.avatars}
              totalCount={thread.avatars.length}
              size={28}
            />
            <span className="ml-2 max-w-[10rem] truncate text-base font-semibold">
              {thread.names}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMinimize();
              }}
              className="hover:bg-accent rounded p-1"
              aria-label="Restore"
            >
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
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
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
        </div>
      )}
    </div>
  );
};

export default ChatWindow;
