import React from "react";
import UserProfileCluster from "@/components/shared/UserProfileCluster";
import { formatTime } from "@/lib/utils";
import type { Thread } from "@/modules/messaging/types/thread";
import ChatMessageStatusIndicator from "@/modules/messaging/components/ChatMessageStatusIndicator";
import type { ChatMessageStatus } from "@/modules/messaging/types/chatMessage";

export interface MessageListItemProps extends Thread {
  onClick?: () => void;
}

const MessageListItem: React.FC<MessageListItemProps> = ({
  avatars,
  names,
  badgeIcon,
  lastMessage,
  lastMessageStatus,
  timestamp,
  unreadCount,
  type,
  onClick,
}) => {
  return (
    <div
      className="hover:bg-accent bg-card text-card-foreground flex cursor-pointer items-center gap-3 px-4 py-3"
      onClick={onClick}
      aria-label={`${type} - ${names} message summary`}
    >
      {/* Avatars */}
      <UserProfileCluster
        avatars={avatars}
        totalCount={avatars.length}
        size={40}
        
      />
      {/* Main content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1">
          <span className="text-card-foreground truncate text-base font-[500]">
            {names}
          </span>
          {badgeIcon && <span className="ml-1">{badgeIcon}</span>}
        </div>
        <div className="text-muted-foreground flex items-center gap-1 truncate text-sm">
          <span className="truncate">{lastMessage}</span>
        </div>
      </div>
      {/* Time & Unread */}
      <div className="flex min-w-[60px] flex-col items-end">
        <span className="flex items-center gap-1">
          <ChatMessageStatusIndicator className="text-muted-foreground mb-1" status={lastMessageStatus as ChatMessageStatus} />
          <span className="text-muted-foreground mb-1 text-xs">
            {lastMessageStatus}
          </span>
          <span className="text-muted-foreground mb-1 text-xs">
            {formatTime(timestamp)}
          </span>
        </span>
        {unreadCount ? (
          <span className="bg-primary text-primary-foreground flex h-5 w-5 items-center justify-center rounded-full text-xs font-semibold">
            {unreadCount}
          </span>
        ) : null}
      </div>
    </div>
  );
};

export default MessageListItem;
