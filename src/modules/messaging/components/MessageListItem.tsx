import React from "react";
import UserProfileCluster from "@/components/shared/UserProfileCluster";
import Eye from "@/assets/images/eye.svg";
import type { ChatMessage } from "@/modules/messaging/types/chatMessage";
import { formatTime } from "@/lib/utils";
export interface Thread {
  id: string;
  avatars: string[];
  names: string;
  badgeIcon?: React.ReactNode;
  lastMessage: string;
  lastMessageStatus?: "read" | "unread" | "sent";
  timestamp: string | number | Date;
  unreadCount?: number;
  messages: ChatMessage[];
  type: "property" | "general" | "one-on-one";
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
          {lastMessageStatus === "read" && <span>✓</span>}
          {lastMessageStatus === "sent" && <span>✓</span>}
          {lastMessageStatus === "unread"}
          <span className="truncate">{lastMessage}</span>
        </div>
      </div>
      {/* Time & Unread */}
      <div className="flex min-w-[60px] flex-col items-end">
        <span className="flex items-center gap-1">
          {lastMessageStatus === "unread" && (
            <img
              src={Eye}
              alt="Unread"
              className="mb-1 inline h-4 w-4 align-text-bottom"
            />
          )}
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
