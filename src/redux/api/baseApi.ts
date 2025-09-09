import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "@/redux/store";
import { logOut, updateToken } from "@/redux/api/auth/userSlice"; // Auth actions
import { Mutex } from "async-mutex";
import type { ApiResponse } from "./type";
import { appToast } from "@/lib/appToast";

// Create a new mutex
const mutex = new Mutex();

// Define the base query function with token injection
const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL, // API base URL from env
  // "http://localhost:3000/dev/",
  prepareHeaders: (headers, { getState }) => {
    // Retrieve the token from the Redux store
    const token = (getState() as RootState).auth.token?.idToken;
    if (token) {
      // Set the WAPR/Authorization header. The 'Bearer' scheme is standard.
      headers.set("authorization", `Bearer ${token}`);
      //don't include credentials
      headers.delete("credentials");
    }
    return headers;
  },
});

// Wrapper around fetchBaseQuery to handle re-authentication
const baseQueryWithReauth: typeof baseQuery = async (
  args,
  api,
  extraOptions,
) => {
  // wait until the mutex is available without locking it
  console.info("Making request:", args, extraOptions);
  await mutex.waitForUnlock();
  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    console.warn("Unauthorized request, attempting to refresh token...");
    // Check if the mutex is currently locked to prevent multiple token refresh attempts
    if (!mutex.isLocked()) {
      console.info("Mutex is not locked, acquiring...");
      const release = await mutex.acquire();
      try {
        console.info("Refreshing token...");
        // Assuming you have a 'refreshToken' endpoint
        const refreshResult = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}auth/refresh-token`,
          // "http://localhost:3000/dev/media/auth/refresh-token",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              refreshToken: (api.getState() as RootState).auth.token
                ?.refreshToken,
            }),
          },
        );
        const refreshData: ApiResponse<{
          accessToken: string;
          idToken: string;
        }> = await refreshResult.json();
        if (refreshData.success && refreshData.data) {
          console.info("Token refreshed successfully");
          api.dispatch(
            updateToken({
              accessToken: refreshData.data.accessToken,
              idToken: refreshData.data.idToken,
            }),
          );
          console.info("Retrying original request with new token");
          result = await baseQuery(args, api, extraOptions);
        } else {
          api.dispatch(logOut());
          appToast.error("Session expired", {
            description: "Your session has expired. Please log in again.",
          });
        }
      } finally {
        release();
      }
    } else {
      console.warn("Mutex is locked, skipping token refresh");
      // Wait until the token is refreshed
      await mutex.waitForUnlock();
      result = await baseQuery(args, api, extraOptions);
    }
  }
  console.info("Request result:", result);

  return result;
};

/**
 * Create a base API to be injected into by other API slices.
 * This API has shared configuration that all other endpoints will use.
 */
export const baseApi = createApi({
  reducerPath: "api",
  // Use the enhanced base query with re-authentication logic
  baseQuery: baseQueryWithReauth,
  // Define global tag types for caching and invalidation
  tagTypes: [
    "User",
    "Post",
    "Auth",
    "Property",
    "Templates",
    "Presentations",
    "Favorites",
    "Assets",
    "PropertyNote",
  ],

  endpoints: () => ({}),
});
