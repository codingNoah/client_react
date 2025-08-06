import React from "react";
import type { Thread } from "@/modules/messaging/types/thread"
import ChatView from "./ChatView";

interface ChatWindowProps {
  thread: Thread;
  onClose: () => void;
  onMinimize: () => void;
  onFocus: () => void;
  zIndex?: number;
  index?: number; // Added index prop
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  thread,
  onClose,
  onMinimize,
  onFocus,
  zIndex,
  index = 0,
}) => {
  // Calculate horizontal position based on index - start from right edge
  const windowWidth = 400; // Width of each window
  const spacing = 5; // Space between windows
  const rightPosition = 20 + index * (windowWidth + spacing); // Start 20px from right edge

  return (
    <div
      className={
        "chat-window bg-card border-border fixed bottom-4 flex h-[30.25rem] w-[21.875rem] cursor-pointer flex-col rounded-tl-[1rem] rounded-tr-[1rem] border shadow-lg transition-all duration-200"
      }
      style={{
        zIndex: 10,
        right: `${rightPosition}px`,
        left: "auto",
        bottom: "-2px",
      }}
      // onClick={onFocus}
    >
      {/* Chat content - no separate header, ChatView handles it */}
      <div className="min-h-0 flex-1">
        <ChatView
          thread={thread}
          onBack={onClose}
          isMobile={false}
          onMinimize={onMinimize}
          isChatWindow={true}
        />
      </div>
    </div>
  );
};

export default ChatWindow;
