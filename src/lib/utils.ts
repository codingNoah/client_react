import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ChatSummaryListItem } from "@/modules/messaging/types/chatSummary";
import type { Thread } from "@/modules/messaging/types/thread";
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

/**
 * Formats a server timestamp for message display, considering user's local timezone.
 * - If today: shows "HH:mm"
 * - If within last 7 days: shows "Mon" (weekday short)
 * - Else: shows as "M/D/YYYY" (e.g., "5/23/2025")
 */
export function formatTime(time: string | number | Date) {
  const date = new Date(time);
  const now = new Date();

  // Convert both to local midnight for comparison
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isToday) {
    // Show hour:minute in user's local time
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Calculate difference in days
  const msPerDay = 24 * 60 * 60 * 1000;
  // Remove time part for both dates
  const localDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const localMsgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((localDate.getTime() - localMsgDate.getTime()) / msPerDay);

  if (diffDays < 7 && diffDays > 0) {
    // Show weekday short (e.g., "Mon")
    return date.toLocaleDateString(undefined, { weekday: 'short' });
  }

  // Else, show as "M/D/YYYY"
  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
}


export function mapChatSummaryToThread(item: ChatSummaryListItem): Thread {
  if ('partner' in item) {
    // Direct chat
    return {
      id: item.partner,
      avatars: [`https://app.homedispo.com${item.userDetails.img}`],
      names: item.userDetails.name,
      badgeIcon: undefined,
      lastMessage: item.lastMessage,
      lastMessageStatus: undefined,
      timestamp: item.lastMessageTimestamp,
      unreadCount: item.unreadCount,
      messages: [],
      type: 'one-on-one',
    };
  } else {
    // Group chat
    return {
      id: item.groupId,
      avatars: item.groupDetails.members.map(m => `https://app.homedispo.com${m.img}`),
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
  // Convert to Date object (assume serverTimestamp is UTC)
  let date: Date;
  if (typeof serverTimestamp === "string" || typeof serverTimestamp === "number") {
    date = new Date(serverTimestamp);
  } else {
    date = serverTimestamp;
  }

  // Use user's local timezone to format as hours and minutes
  // e.g., "14:05" or "2:05 PM" (24h or 12h format)
  // We'll use 12h format with AM/PM for better readability
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}