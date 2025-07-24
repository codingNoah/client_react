import { useState } from 'react';
import { useDispatch } from 'react-redux';
import UserProfileCluster from '@/components/shared/UserProfileCluster';
import { restoreChat, closeChat, restoreMobileChat, dismissMobileChat } from '@/redux/api/messaging/messagingSlice';
import type { ChatWindowState } from '@/redux/api/messaging/messagingSlice';
import type { Thread } from '@/modules/messaging/components/MessageListItem';

type MinimizedChatItemProps =
  | { chat: ChatWindowState; isMobile?: false }
  | { chat: Thread; isMobile: true };

const MinimizedChatItem: React.FC<MinimizedChatItemProps> = ({ chat, isMobile }) => {
  const dispatch = useDispatch();
  const [hovered, setHovered] = useState(false);

  // Support both ChatWindowState (desktop) and Thread (mobile)
  const thread = (isMobile ? chat : (chat as ChatWindowState).thread) as Thread;
  const avatars = Array.isArray(thread.avatars) ? thread.avatars : [];
  const totalCount = avatars.length || 1;
  const chatId = thread.id ?? '';

  return (
    <div
      className="relative cursor-pointer outline-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      tabIndex={0}
      aria-label={`Restore chat`}
    >
      <div
        onClick={() => {
          if (isMobile) {
            chatId && dispatch(restoreMobileChat(chatId));
          } else {
            chatId && dispatch(restoreChat(chatId));
          }
        }}
        className={hovered ? 'pointer-events-none' : 'pointer-events-auto'}
      >
        <UserProfileCluster avatars={avatars.slice(0, 4)} totalCount={totalCount} size={44} />
      </div>
      {hovered && (
        <button
          onClick={e => {
            e.stopPropagation();
            if (isMobile) {
              chatId && dispatch(dismissMobileChat(chatId));
            } else {
              chatId && dispatch(closeChat(chatId));
            }
          }}
          className="absolute -top-2 -right-2 bg-white border border-gray-200 rounded-full w-6 h-6 flex items-center justify-center shadow-md cursor-pointer z-20 transition-colors duration-200 hover:bg-gray-100"
          aria-label="Dismiss minimized chat"
          type="button"
        >
          <span className="text-base font-bold text-gray-400 leading-none">×</span>
        </button>
      )}
    </div>
  );
};

export default MinimizedChatItem; 