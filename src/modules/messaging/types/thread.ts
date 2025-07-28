export interface PropertyThread {
  compositeUserPropertyId: string;
  groupId: string;
  lastMessageTimestamp: number;
  lastMessage: string;
  unreadCount: number;
}

// Thread type definition (move from MessageListItem.tsx or chatMessage.ts if not already present)
export interface Thread {
  id?: string | number;
  avatars: string[];
  names: string;
  badgeIcon?: any;
  lastMessage: string;
  lastMessageStatus?: 'read' | 'unread' | 'sent';
  timestamp: string | number | Date;
  unreadCount?: number;
  messages: any[];
  type: 'property' | 'general' | 'one-on-one';
}


