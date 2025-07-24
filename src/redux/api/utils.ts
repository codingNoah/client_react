import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

/**
 * Type guard to check if an error is a FetchBaseQueryError.
 */
export function isFetchBaseQueryError(
  error: unknown,
): error is FetchBaseQueryError {
  return typeof error === "object" && error != null && "status" in error;
}
