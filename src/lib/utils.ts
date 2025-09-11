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
 * Formats a phone number into the standard "(xxx) xxx-xxxx" format without throwing.
 *
 * This function converts the input into a string, removes all non-digit characters,
 * tolerates an optional leading US country code "1", and formats partial inputs;
 * if more than 10 digits are present, it truncates to the first 10, and if no digits
 * remain it returns an empty string.
 *
 * @param num - A number or string that represents a phone number.
 * @returns A best-effort formatted phone number string.
 */
export function toPhoneFormat(num: number | string): string {
  const digitsOnly = String(num).replace(/\D/g, "");

  // Handle optional leading US country code "1"
  const normalized =
    digitsOnly.length === 11 && digitsOnly.startsWith("1")
      ? digitsOnly.slice(1)
      : digitsOnly;

  if (normalized.length === 0) return "";

  if (normalized.length <= 3) {
    return normalized;
  }

  if (normalized.length <= 6) {
    return `(${normalized.slice(0, 3)}) ${normalized.slice(3)}`;
  }

  const ten = normalized.slice(0, 10);
  return `(${ten.slice(0, 3)}) ${ten.slice(3, 6)}-${ten.slice(6)}`;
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
/**
 * Formats a number or numeric string into a locale-aware string with optional currency formatting.
 *
 * This function uses the Intl.NumberFormat API to format the input number according to the specified options.
 *
 * @param input - The number or numeric string to format.
 * @param options - Optional formatting options including currency, minimumFractionDigits, and maximumFractionDigits.
 * @returns A formatted number string.
 */
export function FormatToNumber({
  input,
  options,
}: {
  input: string | number;
  options?: {
    currency?: string;
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
  };
}): string {
  const { currency, minimumFractionDigits, maximumFractionDigits } =
    options || {};
  const formatter = new Intl.NumberFormat("en-US", {
    style: currency ? "currency" : "decimal",
    currency,
    minimumFractionDigits,
    maximumFractionDigits,
  });
  return formatter.format(
    typeof input === "number" ? input : parseFloat(input),
  );
}
