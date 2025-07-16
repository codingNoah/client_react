import React from 'react';
import type { Thread } from './MessageListItem';
import ChatView from './ChatView';
import UserProfileCluster from '@/components/shared/UserProfileCluster';

interface ChatWindowProps {
  thread: Thread;
  onClose: () => void;
  onMinimize: () => void;
  onFocus: () => void;
  minimized?: boolean;
  zIndex?: number;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ thread, onClose, onMinimize, onFocus, minimized, zIndex }) => {
  return (
    <div
      className={`fixed bottom-4 right-4 bg-card border border-border rounded-xl shadow-lg flex flex-col transition-all duration-200 ${minimized ? 'h-[3.5rem] w-[20rem]' : 'h-[32rem] w-[24rem]'} cursor-pointer`}
      style={{ zIndex: zIndex || 100 }}
      onClick={onFocus}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-card rounded-t-xl">
        <div className="flex items-center gap-2">
          <UserProfileCluster avatars={thread.avatars} totalCount={thread.avatars.length} size={28} />
          <span className="font-semibold text-base ml-2 truncate max-w-[10rem]">{thread.names}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={e => { e.stopPropagation(); onMinimize(); }} className="p-1 rounded hover:bg-accent" aria-label="Minimize">
            <svg width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="6" y="18" width="12" height="2" rx="1" />
            </svg>
          </button>
          <button onClick={e => { e.stopPropagation(); onClose(); }} className="p-1 rounded hover:bg-accent" aria-label="Close">
            <svg width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>
      {/* Chat content */}
      {!minimized && (
        <div className="flex-1 min-h-0">
          <ChatView thread={thread} onBack={onClose} isMobile={false} />
        </div>
      )}
    </div>
  );
};

export default ChatWindow; 