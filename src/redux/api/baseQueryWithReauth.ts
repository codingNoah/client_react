import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { RootState } from "@/redux/store";
import { Mutex } from "async-mutex";
import { isJwtExpired } from "@/lib/utils";
import { updateToken, logOut } from "@/redux/api/auth/userSlice";
import { appToast } from "@/lib/appToast";

const mutex = new Mutex();

export function createBaseQueryWithReauth(baseUrl: string): BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> {
  const rawBaseQuery = fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token?.idToken;
      if (token && !isJwtExpired(token)) {
        headers.set("Authorization", `Bearer ${token}`);
        headers.delete("credentials");
      }
      return headers;
    },
  });

  return async (args, api, extraOptions) => {
    await mutex.waitForUnlock();

    const tryRefresh = async () => {
      const release = await mutex.acquire();
      try {
        const refreshResult = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}auth/refresh-token`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              refreshToken: (api.getState() as RootState).auth.token?.refreshToken,
            }),
          },
        );
        const refreshData = await refreshResult.json() as { success?: boolean; data?: { accessToken: string; idToken: string } };
        if (refreshData?.success && refreshData.data) {
          api.dispatch(updateToken({ accessToken: refreshData.data.accessToken, idToken: refreshData.data.idToken }));
          return true;
        }
        api.dispatch(logOut());
        appToast.error("Session expired", { description: "Your session has expired. Please log in again." });
        return false;
      } finally {
        release();
      }
    };

    // Proactive refresh if token missing or expired
    const currentToken = (api.getState() as RootState).auth.token?.idToken;
    if (!currentToken || isJwtExpired(currentToken)) {
      if (!mutex.isLocked()) {
        const ok = await tryRefresh();
        if (!ok) {
          // If refresh failed, proceed to call anyway (will likely 401) to let consumers handle
        }
      } else {
        await mutex.waitForUnlock();
      }
    }

    let result = await rawBaseQuery(args, api, extraOptions);

    if (result.error && result.error.status === 401) {
      if (!mutex.isLocked()) {
        const ok = await tryRefresh();
        if (ok) {
          result = await rawBaseQuery(args, api, extraOptions);
        }
      } else {
        await mutex.waitForUnlock();
        result = await rawBaseQuery(args, api, extraOptions);
      }
    }

    return result;
  };
}


