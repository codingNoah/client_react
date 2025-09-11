import type { ChatMessageStatus } from "@/modules/messaging/types/chatMessage";

export interface ChatSummary {
  userId: string;
  friendId: string;
  lastMessageId?: string;
  lastMessage?: string;
  lastMessageTimestamp?: number;
  unreadCount?: number;
  isGroup?: boolean;
  type?: string;
  createdAt?: string; // if using timestamps: true
  updatedAt?: string; // if using timestamps: true
}

export interface UserDetails {
  name: string;
  username: string;
  img: string;
  expertise: string;
  location: string;
}

export interface GroupMember extends UserDetails {
  userId: string;
}

export interface GroupDetails {
  groupId: string;
  groupName: string;
  members: GroupMember[];
  totalMembers: number;
  propertyId: string;
  ownerId: string;
}

export interface Presence {
  status: string;
  lastSeen: number;
}

export type ChatSummaryListItem =
  | {
      partner: string;
      lastMessage: string;
      lastMessageTimestamp: number;
      lastMessageId: string;
      lastMessageStatus?: ChatMessageStatus;
      unreadCount: number;
      oldestUnreadTimestamp?: number;
      oldestUnreadMessageId?: string;
      presence?: Presence;
      userDetails: UserDetails;
      isGroup?: false;
    }
  | {
      groupId: string;
      lastMessage: string;
      lastMessageTimestamp: number;
      lastMessageId: string;
      lastMessageStatus?: ChatMessageStatus;
      unreadCount: number;
      oldestUnreadTimestamp?: number;
      oldestUnreadMessageId?: string;
      isGroup: true;
      groupDetails: GroupDetails;
  }; 