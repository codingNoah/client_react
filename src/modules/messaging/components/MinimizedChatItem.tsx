import { useState } from 'react';
import { useDispatch } from 'react-redux';
import UserProfileCluster from '@/components/shared/UserProfileCluster';
import { restoreChat, closeChat } from '@/redux/api/messaging/messagingSlice';
import type { ChatWindowState } from '@/redux/api/messaging/messagingSlice';

interface MinimizedChatItemProps {
  chat: ChatWindowState;
}

const MinimizedChatItem: React.FC<MinimizedChatItemProps> = ({ chat }) => {
  const dispatch = useDispatch();
  const [hovered, setHovered] = useState(false);

  // Use avatars and names from thread, fallback if missing
  const avatars = Array.isArray(chat.thread.avatars) ? chat.thread.avatars : [];
  const totalCount = avatars.length || 1;
  const label = Array.isArray(chat.thread.names) && chat.thread.names.length > 0
    ? chat.thread.names.join(', ')
    : `Chat ${chat.thread.id}`;

  // Ensure id is defined
  const chatId = chat.thread.id ?? '';

  return (
    <div
      className="relative cursor-pointer outline-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      tabIndex={0}
      aria-label={`Restore chat with ${label}`}
    >
      <div
        onClick={() => chatId && dispatch(restoreChat(chatId))}
        className={hovered ? 'pointer-events-none' : 'pointer-events-auto'}
      >
        <UserProfileCluster avatars={avatars.slice(0, 4)} totalCount={totalCount} size={44} />
      </div>
      {hovered && (
        <button
          onClick={e => {
            e.stopPropagation();
            if (chatId) dispatch(closeChat(chatId));
          }}
          className="absolute -top-2 -right-2 bg-white border border-gray-200 rounded-full w-6 h-6 flex items-center justify-center shadow-md cursor-pointer z-20 transition-colors duration-200 hover:bg-gray-100"
          aria-label="Close minimized chat"
          type="button"
        >
          <span className="text-base font-bold text-gray-400 leading-none">×</span>
        </button>
      )}
    </div>
  );
};

export default MinimizedChatItem; 