import React from 'react';
import UserProfileCluster from '@/components/shared/UserProfileCluster';
import Eye from '@/assets/images/eye.svg'
import type { ChatMessage } from '@/modules/messaging/types/chatMessage';
import { formatTime} from '@/lib/utils';
export interface Thread {
  id?: string | number;
  avatars: string[];
  names: string;
  badgeIcon?: React.ReactNode;
  lastMessage: string;
  lastMessageStatus?: 'read' | 'unread' | 'sent';
  time: string | number | Date;
  unreadCount?: number;
  messages: ChatMessage[];
  type: 'property' | 'general' | 'one-on-one';
}

export interface MessageListItemProps extends Thread {
  onClick?: () => void;
}

const MessageListItem: React.FC<MessageListItemProps> = ({
  avatars,
  names,
  badgeIcon,
  lastMessage,
  lastMessageStatus,
  time,
  unreadCount,
  type,
  onClick
}) => {
  return (
    <div className="flex items-center gap-3 py-3 px-4 hover:bg-accent bg-card text-card-foreground cursor-pointer" onClick={onClick}>
      {/* Avatars */}
      <UserProfileCluster avatars={avatars} totalCount={avatars.length} size={40} />
      {/* Main content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <span className="font-[500] text-base truncate text-card-foreground">{names}</span>
          {badgeIcon && <span className="ml-1">{badgeIcon}</span>}
        </div>
        <div className="flex items-center gap-1 text-muted-foreground text-sm truncate">
          {lastMessageStatus === 'read' && <span>✓</span>}
          {lastMessageStatus === 'sent' && <span>✓</span>}
          {lastMessageStatus === 'unread'}
          <span className="truncate">{lastMessage}</span>
        </div>
      </div>
      {/* Time & Unread */}
      <div className="flex flex-col items-end min-w-[60px]">
        <span className="flex items-center gap-1">
          {lastMessageStatus === 'unread' && (
              <img src={Eye} alt="Unread" className="inline w-4 h-4 align-text-bottom mb-1" />
          )}
          <span className="text-xs text-muted-foreground mb-1">{formatTime(time)}</span>
        </span>
        {unreadCount ? (
          <span className="bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold">
            {unreadCount}
          </span>
        ) : null}
      </div>
    </div>
  );
};

export default MessageListItem; 