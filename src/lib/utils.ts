import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function shortenString(str: string, limit: number, suffix = '...'): string {
  if (str.length <= limit) return str;
  return str.slice(0, limit) + suffix;
}
