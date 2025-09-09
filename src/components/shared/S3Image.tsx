import React, { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { useGetObjectMutation } from "@/redux/api/media/mediaApi";
import { Skeleton } from "@/components/ui/skeleton";

// Existing assets (adjust imports if paths differ)
import DefaultProfile from "@/assets/default_profile.webp";
import PlaceholderProperty from "@/assets/images/placeholder_property.png";
import ReiLogo from "@/assets/rei_logo.svg";

/** Image category variants to select built-in fallbacks */
export type S3ImageVariant =
  | "profile"
  | "property"
  | "banner"
  | "logo"
  | "generic";

interface S3ImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  /** S3 object key referencing the image. If omitted/null we render fallback immediately. */
  s3Key?: string | null;
  /** Logical variant to decide automatic fallback image. */
  variant?: S3ImageVariant;
  /** Optional explicit fallback override (takes precedence over variant mapping). */
  fallbackSrc?: string;
  /** Show pulsing skeleton while loading remote URL (default: true). */
  showSkeleton?: boolean;
  /** Optional fixed aspect ratio (e.g. 1.5, 16/9). If provided wraps content. */
  aspectRatio?: number;
  /** Refetch interval in ms (disabled by default). Useful for rapidly changing keys / short expirations. */
  forceRefreshIntervalMs?: number;
  /** If true, treat absence of s3Key as an error and still show skeleton first (default false). */
  suspenseOnEmpty?: boolean;
}

// Map variant to default fallback asset
const FALLBACK_MAP: Record<S3ImageVariant, string> = {
  profile: DefaultProfile,
  property: PlaceholderProperty,
  banner: PlaceholderProperty,
  logo: ReiLogo,
  generic: ReiLogo,
};

export const S3Image: React.FC<S3ImageProps> = ({
  s3Key,
  variant = "generic",
  fallbackSrc,
  showSkeleton = true,
  aspectRatio,
  forceRefreshIntervalMs,
  suspenseOnEmpty = false,
  alt = "Image",
  className,
  style,
  onClick,
  ...rest
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [getObject] = useGetObjectMutation();
  const mountedRef = useRef(true);
  const lastKeyRef = useRef<string | null | undefined>(null);

  const effectiveFallback =
    fallbackSrc || FALLBACK_MAP[variant] || FALLBACK_MAP.generic;

  // Fetch preview whenever s3Key changes
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchPreview = async (key: string) => {
    setLoading(true);
    setError(null);
    try {
      const resp: any = await getObject({ s3_key: key }).unwrap();
      const data = resp?.data || resp;
      if (!mountedRef.current) return;
      setPreviewUrl(data.preview_url || data.download_url || null);
    } catch (e: any) {
      if (!mountedRef.current) return;
      setError(e?.message || "Failed to load image");
      setPreviewUrl(null);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (s3Key === lastKeyRef.current) return; // unchanged
    lastKeyRef.current = s3Key;
    if (!s3Key) {
      setPreviewUrl(null);
      if (!suspenseOnEmpty) {
        setLoading(false);
      } else if (suspenseOnEmpty && showSkeleton) {
        setLoading(true);
      }
      return;
    }
    fetchPreview(s3Key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s3Key]);

  // Optional periodic refresh (for expiring signed URLs)
  useEffect(() => {
    if (!forceRefreshIntervalMs || !s3Key) return;
    const id = setInterval(() => fetchPreview(s3Key), forceRefreshIntervalMs);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceRefreshIntervalMs, s3Key]);

  const showImage = !!previewUrl && !loading;
  const showFallback = !showImage && !loading && (!s3Key || error);
  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    if (!aspectRatio) return <>{children}</>;
    return (
      <span
        className={cn("relative block w-full overflow-hidden", className)}
        style={{ ...(style || {}), aspectRatio: String(aspectRatio) }}
        onClick={onClick}
      >
        {children}
      </span>
    );
  };

  return (
    <Wrapper>
      <span
        className={cn(
          "relative inline-block h-full w-full",
          !aspectRatio && className,
        )}
        style={!aspectRatio ? style : undefined}
        onClick={!aspectRatio ? onClick : undefined}
      >
        {showImage && (
          <img
            src={previewUrl || undefined}
            alt={alt}
            className={cn("block h-full w-full object-cover")}
            {...rest}
          />
        )}
        {loading && showSkeleton && (
          <Skeleton
            className={cn(
              "flex h-full w-full items-center justify-center overflow-hidden rounded-md",
              !aspectRatio && !className && "min-h-[120px] min-w-[120px]",
            )}
          >
            <span className="text-muted-foreground text-xs font-medium">
              Loading...
            </span>
          </Skeleton>
        )}
        {showFallback && (
          <img
            src={effectiveFallback}
            alt={alt}
            draggable={false}
            className={cn(
              "block h-full w-full object-cover opacity-90 select-none",
            )}
            {...rest}
          />
        )}
        {error && !loading && (
          <span className="pointer-events-none absolute inset-0 flex items-end justify-end p-1">
            <span className="rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
              Err
            </span>
          </span>
        )}
      </span>
    </Wrapper>
  );
};

export default S3Image;
