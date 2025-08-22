"use client";
import {
  createContext,
  type ReactNode,
  useMemo,
  useRef,
  useState,
  useCallback,
  useEffect,
} from "react";
import { useGetPropertyCoreForEditQuery } from "@/redux/api/property/propertyApi";
import type { CorePropertyType } from "@/redux/api/property/propertyTypes";
import { useGetObjectMutation } from "@/redux/api/media/mediaApi";

export interface PropertyDataContextValue {
  propertyId: string;
  data: CorePropertyType | undefined;
  raw: unknown;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => void;
  /**
   * Preview items (ordered according to backend images array)
   */
  imagePreviews: PreviewItem[];
  /**
   * Invoke to (re)fetch preview URLs for all property images. Returns snapshot state.
   * Internally skips fresh cached entries; refreshes expired / missing.
   */
  getPreviews: () => {
    items: PreviewItem[];
    isLoading: boolean;
    error: any;
  };
  /** Force clear preview cache (normally auto on propertyId change). */
  resetPreviewCache: () => void;
}

// ---------------- Preview Caching Types ----------------
export interface PreviewItem {
  s3Key: string;
  previewUrl?: string;
  downloadUrl?: string;
  originalFileName?: string;
  status: "idle" | "loading" | "ready" | "error";
  error?: any;
  expiresAt?: number; // epoch ms
}

// eslint-disable-next-line react-refresh/only-export-components
export const PropertyDataContext = createContext<
  PropertyDataContextValue | undefined
>(undefined);

export function PropertyDataProvider({
  propertyId,
  children,
}: {
  propertyId: string;
  children: ReactNode;
}) {
  const query = useGetPropertyCoreForEditQuery(propertyId, {
    refetchOnMountOrArgChange: true,
  });
  const {
    data: responseData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = query;

  // -------- Preview URL cache --------
  const CACHE_REFRESH_BUFFER_MS = 60_000; // refresh 60s before expiry
  const previewsRef = useRef<Map<string, PreviewItem>>(new Map());
  const [version, setVersion] = useState(0); // bump to trigger re-render
  const bump = () => setVersion((v) => (v === 9_999 ? 0 : v + 1));

  const [getObject] = useGetObjectMutation();
  const inFlightRef = useRef<Map<string, Promise<void>>>(new Map());

  const resetPreviewCache = useCallback(() => {
    previewsRef.current.clear();
    inFlightRef.current.clear();
    bump();
  }, []);

  // Reset cache when property changes
  useEffect(() => {
    resetPreviewCache();
  }, [propertyId, resetPreviewCache]);

  const propertyImages: { s3_key: string; order?: string | number }[] = useMemo(
    () => ((responseData as any)?.data?.images || []) as any[],
    [responseData],
  );

  const ensureEntry = (s3Key: string) => {
    if (!previewsRef.current.has(s3Key)) {
      previewsRef.current.set(s3Key, {
        s3Key,
        status: "idle",
      });
    }
    return previewsRef.current.get(s3Key)!;
  };

  const shouldRefetch = (item: PreviewItem) => {
    if (item.status === "idle" || item.status === "error") return true;
    if (item.status === "ready" && item.expiresAt) {
      const remaining = item.expiresAt - Date.now();
      return remaining < CACHE_REFRESH_BUFFER_MS;
    }
    return false;
  };

  const fetchForKey = useCallback(
    async (s3Key: string) => {
      const existing = ensureEntry(s3Key);
      if (!shouldRefetch(existing)) return; // fresh enough
      if (existing.status === "loading") return; // already loading
      const inflight = inFlightRef.current.get(s3Key);
      if (inflight) return inflight;
      const run = (async () => {
        const entry = ensureEntry(s3Key);
        entry.status = "loading";
        entry.error = undefined;
        bump();
        try {
          const res: any = await getObject({ s3_key: s3Key }).unwrap();
          const data = res?.data || res; // handle ApiResponse wrapper or raw
          entry.previewUrl = data.preview_url;
          entry.downloadUrl = data.download_url;
          entry.originalFileName = data.original_file_name;
          // expires_in is seconds; convert to ms
          if (typeof data.expires_in === "number") {
            entry.expiresAt = Date.now() + data.expires_in * 1000;
          } else {
            entry.expiresAt = Date.now() + 5 * 60_000; // default 5m
          }
          entry.status = "ready";
        } catch (err) {
          entry.status = "error";
          entry.error = err;
        } finally {
          inFlightRef.current.delete(s3Key);
          bump();
        }
      })();
      inFlightRef.current.set(s3Key, run);
      return run;
    },
    [getObject],
  );

  const getPreviews = useCallback(() => {
    // Kick off any needed fetches (fire and forget)
    propertyImages.forEach((img: any) => {
      const s3Key = img?.s3_key;
      if (!s3Key) return;
      const entry = ensureEntry(s3Key);
      if (shouldRefetch(entry)) void fetchForKey(s3Key);
    });
    const items: PreviewItem[] = propertyImages
      .map((img: any) => ensureEntry(img.s3_key))
      .map((it) => ({ ...it })); // shallow clone for immutability safety
    const isLoadingAny = items.some((i) => i.status === "loading");
    const errorAny = items.find((i) => i.status === "error")?.error;
    return {
      items,
      isLoading: isLoadingAny,
      error: errorAny,
    };
  }, [propertyImages, fetchForKey]);

  // Expose ordered previews derived each render (version dependency ensures updates)
  const imagePreviews: PreviewItem[] = useMemo(() => {
    return propertyImages.map((img: any) => ensureEntry(img.s3_key));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propertyImages, version]);

  const value: PropertyDataContextValue = useMemo(
    () => ({
      propertyId,
      data: (responseData as any)?.data as CorePropertyType | undefined,
      raw: responseData,
      isLoading,
      isFetching,
      isError,
      error,
      refetch: () => refetch(),
      imagePreviews,
      getPreviews,
      resetPreviewCache,
    }),
    [
      propertyId,
      responseData,
      isLoading,
      isFetching,
      isError,
      error,
      refetch,
      imagePreviews,
      getPreviews,
      resetPreviewCache,
    ],
  );

  return (
    <PropertyDataContext.Provider value={value}>
      {children}
    </PropertyDataContext.Provider>
  );
}
