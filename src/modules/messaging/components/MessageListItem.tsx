import React from 'react';

export interface MessageListItemProps {
  id?: string | number;
  avatars: string[];
  names: string;
  badgeIcon?: React.ReactNode;
  lastMessage: string;
  lastMessageStatus?: 'read' | 'unread' | 'sent';
  time: string;
  unreadCount?: number;
}

const MessageListItem: React.FC<MessageListItemProps> = ({
  avatars,
  names,
  badgeIcon,
  lastMessage,
  lastMessageStatus,
  time,
  unreadCount,
}) => {
  return (
    <div className="flex items-center gap-3 py-3 px-2 hover:bg-gray-50 cursor-pointer">
      {/* Avatars */}
      <div className="flex -space-x-2">
        {avatars.slice(0, 3).map((src, idx) => (
          <img
            key={idx}
            src={src}
            alt="Avatar"
            className="w-10 h-10 rounded-full border-2 border-white object-cover"
            style={{ zIndex: 10 - idx }}
          />
        ))}
        {avatars.length > 3 && (
          <span className="w-10 h-10 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-xs font-semibold text-gray-600" style={{ zIndex: 7 }}>
            +{avatars.length - 3}
          </span>
        )}
      </div>
      {/* Main content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <span className="font-semibold text-base text-gray-800 truncate">{names}</span>
          {badgeIcon && <span className="ml-1">{badgeIcon}</span>}
        </div>
        <div className="flex items-center gap-1 text-gray-500 text-sm truncate">
          {lastMessageStatus === 'read' && <span>✓</span>}
          {lastMessageStatus === 'sent' && <span>✓</span>}
          {lastMessageStatus === 'unread' && <span className="font-bold">👁️</span>}
          <span className="truncate">{lastMessage}</span>
        </div>
      </div>
      {/* Time & Unread */}
      <div className="flex flex-col items-end min-w-[60px]">
        <span className="text-xs text-gray-400 mb-1">{time}</span>
        {unreadCount ? (
          <span className="bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold">
            {unreadCount}
          </span>
        ) : null}
      </div>
    </div>
  );
};

export default MessageListItem; 