import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "@/redux/store";
import { logOut, updateToken } from "@/redux/api/auth/userSlice";
import { Mutex } from "async-mutex";
import type { ApiResponse } from "./type";
import { appToast } from "@/lib/appToast";

// ==== Service Routing Types & Config ====

export type ServiceKey = "core" | "golang" | "comp";

const SERVICE_BASE_URLS: Record<ServiceKey, string> = {
  core: import.meta.env.VITE_API_BASE_URL,
  golang: import.meta.env.VITE_API_GOLANG_BASE_URL,
  comp: import.meta.env.VITE_API_COMP_BASE_URL,
};

// Warn early if any base URL missing (dev visibility)
Object.entries(SERVICE_BASE_URLS).forEach(([key, val]) => {
  console.log(`[baseApi] Service '${key}' base URL:`, val);
  if (!val) {
    console.warn(`[baseApi] Missing environment base URL for service '${key}'`);
  }
});

// ==== Utility ====

function joinUrl(base: string, path: string) {
  if (!base) return path;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (!base.endsWith("/") && !path.startsWith("/")) return base + path;
  if (base.endsWith("/") && path.startsWith("/")) return base + path.slice(1);
  return base + path;
}

// Ensure URL is safely encoded for requests/UI display
function encodeUrl(urlStr: string): string {
  try {
    const u = new URL(urlStr);
    // Re-encode each path segment without double-encoding
    u.pathname = u.pathname
      .split("/")
      .map((seg) => (seg ? encodeURIComponent(decodeURIComponent(seg)) : seg))
      .join("/");
    // Rebuild search params to ensure proper encoding
    const sp = new URLSearchParams();
    u.searchParams.forEach((value, key) => {
      // decode+encode to normalize any pre-encoded pieces
      sp.append(
        decodeURIComponent(key),
        value != null ? decodeURIComponent(value) : "",
      );
    });
  u.search = sp.toString() ? `?${new URLSearchParams(sp).toString()}` : "";
    return u.toString();
  } catch {
    // If parsing fails (shouldn't for absolute URLs), return original
    return urlStr;
  }
}

// Registry: endpointName -> service
const endpointServiceMap = new Map<string, ServiceKey>();

export function registerEndpointsService(
  service: ServiceKey,
  endpointNames: string[],
) {
  endpointNames.forEach((n) => endpointServiceMap.set(n, service));
}

// Mutex for token refresh
const mutex = new Mutex();

// Raw base query (no fixed baseUrl)
const rawBaseQuery = fetchBaseQuery({
  baseUrl: "",
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token?.idToken;
    if (token) {
      headers.set("authorization", `Bearer ${token}`);
      headers.delete("credentials");
    }
    return headers;
  },
});

// Routed base query chooses service by (a) explicit meta.service or (b) registry mapping
const routedBaseQuery: typeof rawBaseQuery = async (args, api, extra) => {
  let request = args;
  if (typeof request === "string") request = { url: request };

  let service: ServiceKey = "core";

  // Explicit override
  const explicit =
    typeof request === "object" && (request as any).meta?.service;
  if (explicit) {
    service = (request as any).meta.service as ServiceKey;
  } else {
    // Lookup from registry using the endpoint name
    const mapped = endpointServiceMap.get(api.endpoint as string);
    if (mapped) service = mapped;
  }

  const base = SERVICE_BASE_URLS[service] || SERVICE_BASE_URLS.core;

  if (typeof request === "object") {
    const preserveQuery = !!(request as any).meta?.preserveQuery;
    const originalUrl = joinUrl(base, (request as any).url);

    // If caller passed params and wants to preserve raw query formatting,
    // append them without encoding and remove params so baseQuery won't re-encode.
    let finalUrl = originalUrl;
    if (preserveQuery && (request as any).params) {
      const params = (request as any).params as Record<string, any>;
      const parts: string[] = [];
      Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null) return;
        if (Array.isArray(value)) {
          value.forEach((v) => parts.push(`${key}=${String(v)}`));
        } else {
          parts.push(`${key}=${String(value)}`);
        }
      });
      if (parts.length) {
        finalUrl += (finalUrl.includes("?") ? "&" : "?") + parts.join("&");
      }
      // Prevent fetchBaseQuery from adding its own encoded params
      const { params: _omit, ...rest } = request as any;
      request = rest as any;
    }

    request = {
      ...(request as any),
      url: preserveQuery ? finalUrl : encodeUrl(finalUrl),
    } as any;
  }

  return rawBaseQuery(request, api, extra);
};

// Token refresh wrapper (always refresh via 'core')
const baseQueryWithReauth: typeof routedBaseQuery = async (
  args,
  api,
  extra,
) => {
  await mutex.waitForUnlock();
  let result = await routedBaseQuery(args, api, extra);

  if (result.error && result.error.status === 401) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire();
      try {
        const refreshRes = await fetch(
          joinUrl(SERVICE_BASE_URLS.core, "auth/refresh-token"),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              refreshToken: (api.getState() as RootState).auth.token
                ?.refreshToken,
            }),
          },
        );
        const refreshData: ApiResponse<{
          accessToken: string;
          idToken: string;
        }> = await refreshRes.json();

        if (refreshData.success && refreshData.data) {
          api.dispatch(
            updateToken({
              accessToken: refreshData.data.accessToken,
              idToken: refreshData.data.idToken,
            }),
          );
          result = await routedBaseQuery(args, api, extra);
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
      await mutex.waitForUnlock();
      result = await routedBaseQuery(args, api, extra);
    }
  }

  return result;
};

// ==== Base API ====

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "User",
    "Post",
    "Auth",
    "Property",
    "Templates",
    "Presentations",
    "Favorites",
    "Assets",
    "Messaging",
    "Notifications",
  ],
  endpoints: () => ({}),
});

// ==== Helper to inject endpoints bound to a service ====

// Derive the concrete endpoint builder type from baseApi
type EndpointBuilderType = Parameters<
  Parameters<typeof baseApi.injectEndpoints>[0]["endpoints"]
>[0];

// Exported alias for downstream slices to get strong typing
export type BaseEndpointBuilder = EndpointBuilderType;

export function injectServiceEndpoints<Defs extends Record<string, any>>(
  service: ServiceKey,
  build: (builder: EndpointBuilderType) => Defs,
  options?: { overrideExisting?: boolean },
) {
  return baseApi.injectEndpoints({
    endpoints: (builder) => {
      const defs = build(builder as EndpointBuilderType);
      registerEndpointsService(service, Object.keys(defs));
      return defs;
    },
    overrideExisting: options?.overrideExisting,
  });
}
