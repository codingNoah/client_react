import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ChatSummaryListItem } from "@/modules/messaging/types/chatSummary";
import type { Thread } from "@/modules/messaging/types/thread";
import type { ChatMessage } from "@/modules/messaging/types/chatMessage";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shortenString(str: string, limit: number, suffix = '...'): string {
  if (str.length <= limit) return str;
  return str.slice(0, limit) + suffix;
}


export function formatFileSize(size?: number) {
  if (!size) return "";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  if (size < 1024 * 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  return `${(size / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function formatTime(time: string | number | Date) {
  const date = new Date(time);
  const now = new Date();

  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isToday) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const msPerDay = 24 * 60 * 60 * 1000;
  const localDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const localMsgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((localDate.getTime() - localMsgDate.getTime()) / msPerDay);

  if (diffDays < 7 && diffDays > 0) {
    return date.toLocaleDateString(undefined, { weekday: 'short' });
  }

  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
}


export function mapChatSummaryToThread(item: ChatSummaryListItem): Thread {
  if ('partner' in item) {
    return {
      id: item.partner,
      avatars: [item.userDetails.img],
      names: item.userDetails.name,
      badgeIcon: undefined,
      lastMessage: item.lastMessage,
      lastMessageStatus: item.lastMessageStatus,
      timestamp: item.lastMessageTimestamp,
      unreadCount: item.unreadCount,
      messages: [],
      type: 'one-on-one',
    };
  } else {
    return {
      id: item.groupId,
      avatars: item.groupDetails.members.map(m => m.img),
      names: item.groupDetails.groupName,
      badgeIcon: undefined,
      lastMessage: item.lastMessage,
      lastMessageStatus: undefined,
      timestamp: item.lastMessageTimestamp,
      unreadCount: item.unreadCount,
      messages: [],
      type: 'general',
    };
  }
}

export function formatTimeForMessageItem(serverTimestamp: number | string | Date): string {
  let date: Date;
  if (typeof serverTimestamp === "string" || typeof serverTimestamp === "number") {
    date = new Date(serverTimestamp);
  } else {
    date = serverTimestamp;
  }

  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function getOtherIdFromHashPair(currentId: string, idPair: string): string  {
  const [firstId, secondId] = idPair.split("#");
  if (currentId !== firstId) return firstId;
  if (currentId !== secondId) return secondId;
  return "";
}

export const sortMessagesChronologically = (messages: ChatMessage[]): ChatMessage[] => {
  return [...messages].sort((a, b) => a.timestamp - b.timestamp);
};


export function getDefaultGroupNameFromUsers(
  users: Array<{ name: string }>,
  maxLength: number = 32
): string {
  if (!users || users.length === 0) return "New Group";
  const names = users.map(u => u.name).filter(Boolean);
  if (names.length === 0) return "New Group";
  let groupName = "";
  let count = 0;
  for (let i = 0; i < names.length; i++) {
    const nextName = names[i];
    const tentative = groupName
      ? `${groupName}, ${nextName}`
      : nextName;

    if (tentative.length > maxLength) break;
    groupName = tentative;
    count = i + 1;
  }
  if (count < names.length) {
    groupName += "...";
  }
  return groupName || "New Group";
}

export function stripPrefixWithHash(identifier: string, prefix: string): string {
  const fullPrefix = `${prefix}#`;
  if (identifier.startsWith(fullPrefix)) {
    return identifier.slice(fullPrefix.length);
  }
  return identifier;
}

export function concatIdsWithHash(id1: string, id2: string): string {
  const [first, second] = [id1, id2].sort();
  return `${first}#${second}`;
}