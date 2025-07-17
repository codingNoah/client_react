import React from 'react';
import type { Thread } from './MessageListItem';
import ChatView from './ChatView';
import UserProfileCluster from '@/components/shared/UserProfileCluster';

interface ChatWindowProps {
  thread: Thread;
  onClose: () => void;
  onMinimize: () => void;
  onFocus: () => void;
  zIndex?: number;
  index?: number; // Added index prop
}

const ChatWindow: React.FC<ChatWindowProps> = ({ thread, onClose, onMinimize, onFocus, zIndex, index = 0 }) => {
  // Calculate horizontal position based on index - start from right edge
  const windowWidth = 400; // Width of each window
  const spacing = 5; // Space between windows
  const rightPosition = 20 + (index * (windowWidth + spacing)); // Start 20px from right edge

  return (
    <div
      className={"fixed bottom-4 bg-card border border-border rounded-tr-[1rem] rounded-tl-[1rem] shadow-lg flex flex-col transition-all duration-200 h-[30.25rem] w-[21.875rem] cursor-pointer"}
      style={{ 
        zIndex: zIndex || 100,
        right: `${rightPosition}px`,
        left: 'auto',
        bottom: '-2px',
      }}
      // onClick={onFocus}
    >
      {/* Chat content - no separate header, ChatView handles it */}
      <div className="flex-1 min-h-0">
        <ChatView 
          thread={thread} 
          onBack={onClose} 
          isMobile={false} 
          onMinimize={onMinimize}
        />
      </div>
    </div>
  );
};

export default ChatWindow; 