import type { ChatMessage, ChatMessageStatus } from "@/modules/messaging/types/chatMessage";

export interface PropertyThread {
  compositeUserPropertyId: string;
  groupId: string;
  lastMessageTimestamp: number;
  lastMessage: string;
  unreadCount: number;
}

// Thread type definition (move from MessageListItem.tsx or chatMessage.ts if not already present)
export interface Thread {
  id: string;
  avatars: string[];
  names: string;
  badgeIcon?: React.ReactNode;
  lastMessage: string;
  lastMessageStatus?: ChatMessageStatus;
  timestamp: string | number | Date;
  unreadCount?: number;
  messages: ChatMessage[];
  type: "property" | "general" | "one-on-one";
}


