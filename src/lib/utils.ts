import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ChatSummaryListItem } from "@/modules/messaging/types/chatSummary";
import type { Thread } from "@/modules/messaging/types/thread";
import type { ChatMessage } from "@/modules/messaging/types/chatMessage";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shortenString(
  str: string,
  limit: number,
  suffix = "...",
): string {
  if (str.length <= limit) return str;
  return str.slice(0, limit) + suffix;
}

export function formatFileSize(size?: number) {
  if (!size) return "";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  if (size < 1024 * 1024 * 1024)
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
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
    // Show hour:minute in user's local time
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  const msPerDay = 24 * 60 * 60 * 1000;
  const localDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const localMsgDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const diffDays = Math.round(
    (localDate.getTime() - localMsgDate.getTime()) / msPerDay,
  );

  if (diffDays < 7 && diffDays > 0) {
    // Show weekday short (e.g., "Mon")
    return date.toLocaleDateString(undefined, { weekday: "short" });
  }

  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
}

/**
 * Formats a phone number into the standard "(xxx) xxx-xxxx" format.
 *
 * This function converts the input into a string, removes all non-digit characters,
 * and verifies that exactly 10 digits remain. It then formats the digits as
 * a US phone number.
 *
 * @param num - A number or string that represents a phone number.
 * @returns The formatted phone number string in the format "(xxx) xxx-xxxx".
 * @throws {Error} If the input does not yield exactly 10 digits after stripping non-digit characters.
 */
export function toPhoneFormat(num: number | string): string {
  const digits = num.toString().replace(/\D/g, ""); // Remove non-digit characters
  if (digits.length !== 10) throw new Error("Input must be a 10-digit number");

  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function mapChatSummaryToThread(item: ChatSummaryListItem): Thread {
  if ("partner" in item) {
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
      type: "one-on-one",
    };
  } else {
    return {
      id: item.groupId,
      avatars: item.groupDetails.members.map((m) => m.img),
      names: item.groupDetails.groupName,
      badgeIcon: undefined,
      lastMessage: item.lastMessage,
      lastMessageStatus: undefined,
      timestamp: item.lastMessageTimestamp,
      unreadCount: item.unreadCount,
      messages: [],
      type: "general",
    };
  }
}

export function formatTimeForMessageItem(
  serverTimestamp: number | string | Date,
): string {
  let date: Date;
  if (
    typeof serverTimestamp === "string" ||
    typeof serverTimestamp === "number"
  ) {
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

export function getOtherIdFromHashPair(
  currentId: string,
  idPair: string,
): string {
  const [firstId, secondId] = idPair.split("#");
  if (currentId !== firstId) return firstId;
  if (currentId !== secondId) return secondId;
  return "";
}

export const sortMessagesChronologically = (
  messages: ChatMessage[],
): ChatMessage[] => {
  return [...messages].sort((a, b) => a.timestamp - b.timestamp);
};

export function getDefaultGroupNameFromUsers(
  users: Array<{ name: string }>,
  maxLength: number = 32,
): string {
  if (!users || users.length === 0) return "New Group";
  const names = users.map((u) => u.name).filter(Boolean);
  if (names.length === 0) return "New Group";
  let groupName = "";
  let count = 0;
  for (let i = 0; i < names.length; i++) {
    const nextName = names[i];
    const tentative = groupName ? `${groupName}, ${nextName}` : nextName;

    if (tentative.length > maxLength) break;
    groupName = tentative;
    count = i + 1;
  }
  if (count < names.length) {
    groupName += "...";
  }
  return groupName || "New Group";
}

export function stripPrefixWithHash(
  identifier: string,
  prefix: string,
): string {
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

// JWT helpers
export function isJwtExpired(
  token?: string | null,
  options?: { clockSkewSeconds?: number },
): boolean {
  if (!token) return true;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return true;
    let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const pad = base64.length % 4;
    if (pad) base64 += "=".repeat(4 - pad);
    // atob exists in browsers; this app runs in the browser
    const json = atob(base64);
    const payload = JSON.parse(json) as { exp?: number };
    if (typeof payload.exp !== "number") return true;
    const skew = options?.clockSkewSeconds ?? 30; // default 30s clock skew
    const now = Math.floor(Date.now() / 1000);
    return now >= payload.exp - skew;
  } catch {
    return true;
  }
}