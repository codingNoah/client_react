/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useContext,
  useMemo,
  useCallback,
  useState,
  useEffect,
  useRef,
} from "react";
import { useGetPropertyDocumentsQuery } from "@/redux/api/property/propertyApi";
import { useGetObjectMutation } from "@/redux/api/media/mediaApi";
import { generatePdfThumbnail } from "@/modules/property-listing/lib/pdfThumb";
import type {
  DocumentStructure,
  PropertyDocuments,
  customDocuments,
} from "@/redux/api/property/propertyTypes";
import {
  documentTypeLabels,
  type DocumentTypeKey,
} from "@/modules/property-listing/lib/type";

// Preview meta kinds we currently differentiate.
export type PreviewKind = "image" | "video" | "pdf" | "document" | "generic";

export interface ResolvedPreviewMeta {
  s3_key: string;
  status: "loading" | "ready" | "error";
  kind: PreviewKind;
  url?: string; // image: direct; pdf: thumbnail data URL
  originalUrl?: string; // original downloadable URL
  name?: string;
  error?: string;
}

// Key can be a built-in DocumentTypeKey or a custom string (user defined)
export interface DocumentCategoryView {
  key: string;
  label: string;
  // Files will be enriched with preview/download URLs and metadata after fetch.
  files: (DocumentStructure & {
    previewUrl?: string; // original preview (signed) URL
    downloadUrl?: string; // signed download URL
    expiresIn?: number; // seconds until expiry
    kind?: PreviewKind; // classified kind after enrichment
    thumbnailUrl?: string; // only for first PDF (generated image)
    url?: string; // ensure url always present after enrichment for UI fallbacks
  })[];
  count: number;
  isCustom?: boolean; // distinguishes custom categories
  primaryPreview?: {
    kind: PreviewKind;
    url?: string; // image: direct; pdf: thumbnail (only first) or undefined until enrichment
    s3_key?: string;
    name?: string;
  };
}

interface PropertyDocumentsContextValue {
  categories: DocumentCategoryView[];
  builtInCategories: DocumentCategoryView[]; // convenience filtered arrays
  customCategories: DocumentCategoryView[];
  loading: boolean; // initial load while modal just opened & no data
  fetching: boolean; // any in-flight fetch (includes loading)
  refetch: () => void;
  startFetching: () => void; // imperative activator
  activated: boolean; // whether fetching has been activated
  error?: string;
  totalDocuments: number;
  hasAny: boolean;
  generateFilePreview: (
    file: DocumentStructure,
  ) => Promise<ResolvedPreviewMeta>;
  ensureCategoryPreviews: (category: string) => Promise<ResolvedPreviewMeta[]>;
  isCustomCategory: (key: string) => boolean;
}

const PropertyDocumentsContext =
  createContext<PropertyDocumentsContextValue | null>(null);

// Business / UX ordering (customDocuments intentionally omitted for now)
const ORDERED_KEYS: DocumentTypeKey[] = [
  "mortgageStatement",
  "insurance",
  "sellerDisclosures",
  "inspectionReport",
  "countyTaxStatement",
  "additionalContract",
  "additionalLiens",
  "amendments",
  "addendums",
  "hoaAndCcr",
  "jvAgreement",
  "nonDisclosureAgreement",
  "solar",
];

// Simple classifier for preview kind.

// 2. Create a clean, maintainable mapping of kinds to their file extensions.
// This makes it easy to add more formats in the future.
const fileTypeMappings: Record<Exclude<PreviewKind, "generic">, RegExp> = {
  image: /(\.png|\.jpe?g|\.webp|\.gif|\.svg|\.avif)$/i,
  video: /(\.mp4|\.mov|\.webm|\.mkv|\.avi)$/i,
  pdf: /\.pdf$/i,
  document: /(\.doc|\.docx)$/i, // Specifically for Microsoft Word
};

/**
 * Classifies a file type based on its URL or name.
 * It is robust against URL query parameters and handles images, videos, PDFs, and Word documents.
 *
 * @param urlOrName - The full URL or simple filename to classify.
 * @returns The classification of the file (e.g., "image", "pdf", "document").
 */
export function classifyKind(urlOrName?: string): PreviewKind {
  // Return 'generic' for empty or nullish input.
  if (!urlOrName) {
    return "generic";
  }

  let cleanPath: string;

  try {
    // 3. Use the URL constructor for the most reliable parsing.
    // It automatically removes query strings (?) and hash fragments (#).
    cleanPath = new URL(urlOrName, "http://dummybase.com").pathname;
  } catch (_error) {
    // If the constructor fails, it's not a full URL.
    // Fall back to using the original string for simple filenames like "my_report.docx".
    cleanPath = urlOrName;
  }

  // 4. Iterate through the mappings to find a match.
  for (const kind in fileTypeMappings) {
    const regex = fileTypeMappings[kind as keyof typeof fileTypeMappings];
    if (regex.test(cleanPath)) {
      return kind as PreviewKind;
    }
  }

  // If no specific type matches, it's generic.
  return "generic";
}

// Normalize raw API payload to view models (built-in + custom).
function normalizeDocuments(data?: PropertyDocuments): {
  all: DocumentCategoryView[];
  builtIns: DocumentCategoryView[];
  customs: DocumentCategoryView[];
} {
  const builtIns: DocumentCategoryView[] = ORDERED_KEYS.map((key) => {
    const raw = (data as any)?.[key] as DocumentStructure[] | undefined;
    const safeFiles = Array.isArray(raw)
      ? raw.filter((f) => f && (f.s3_key || f.url || f.name))
      : [];
    const first = safeFiles[0];
    let primaryPreview: DocumentCategoryView["primaryPreview"] | undefined;
    if (first) {
      const kind = classifyKind(first.url || first.name);
      primaryPreview = {
        kind,
        url: kind === "image" ? first.url : undefined,
        s3_key: first.s3_key,
        name: first.name,
      };
    }
    return {
      key,
      label: documentTypeLabels[key],
      files: safeFiles,
      count: safeFiles.length,
      primaryPreview,
      isCustom: false,
    };
  });
  const customsRaw: customDocuments[] = data?.customDocuments || [];
  const customs: DocumentCategoryView[] = customsRaw.map((c) => {
    const safeFiles = Array.isArray(c.docs)
      ? c.docs.filter((f) => f && (f.s3_key || f.url || f.name))
      : [];
    const first = safeFiles[0];
    let primaryPreview: DocumentCategoryView["primaryPreview"] | undefined;
    if (first) {
      const kind = classifyKind(first.url || first.name);
      primaryPreview = {
        kind,
        url: kind === "image" ? first.url : undefined,
        s3_key: first.s3_key,
        name: first.name,
      };
    }
    return {
      key: c.key,
      label: c.label,
      files: safeFiles,
      count: safeFiles.length,
      primaryPreview,
      isCustom: true,
    };
  });
  return { all: [...builtIns, ...customs], builtIns, customs };
}

interface ProviderProps {
  propertyId: string;
  children: React.ReactNode;
}

export const PropertyDocumentsProvider: React.FC<ProviderProps> = ({
  propertyId,
  children,
}) => {
  const [activated, setActivated] = useState(false);
  const queryState = useGetPropertyDocumentsQuery(propertyId, {
    skip: !activated,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const {
    data,
    isFetching,
    isLoading,
    isError,
    error,
    refetch: rtkRefetch,
  } = queryState;
  const firstLoad = activated && !data && isLoading;
  const [enriching, setEnriching] = useState(false);

  // PDF thumbnail cache removed (thumbnails generated only for first PDF and stored inline).

  // Enriched categories with URLs & metadata
  const [categories, setCategories] = useState<DocumentCategoryView[]>(
    () => normalizeDocuments(undefined).all,
  );
  const [builtInCategories, setBuiltInCategories] = useState<
    DocumentCategoryView[]
  >(() => normalizeDocuments(undefined).builtIns);
  const [customCategories, setCustomCategories] = useState<
    DocumentCategoryView[]
  >(() => []);
  const totalDocuments = useMemo(
    () => categories.reduce((sum, c) => sum + c.count, 0),
    [categories],
  );
  const hasAny = totalDocuments > 0;

  // Real object retrieval via mediaApi
  const [fetchObject] = useGetObjectMutation();

  // Cache signed URL lookups across refetches: s3_key -> { previewUrl, downloadUrl, expiresAt }
  const urlCacheRef = useRef<
    Record<
      string,
      { previewUrl: string; downloadUrl?: string; expiresAt: number }
    >
  >({});

  // Removed concurrency limiting per requirement; will fetch all presigned URLs in parallel.

  // Enrich ALL files with concurrency + caching after documents are fetched & activated.
  useEffect(() => {
    let cancelled = false;
    if (!activated || !data?.data) return;
    (async () => {
      setEnriching(true);
      const normalized = normalizeDocuments(data.data as any);
      const baseCats = normalized.all;
      // Show base categories & split arrays immediately (avoid empty flicker).
      setCategories((prev) => (prev.length ? prev : baseCats));
      setBuiltInCategories(normalized.builtIns);
      setCustomCategories(normalized.customs);

      // Collect all files needing resolution.
      interface PendingFileRef {
        file: DocumentStructure;
        catKey: string; // allow custom keys
        index: number;
      }
      const pending: PendingFileRef[] = [];
      const now = Date.now();
      for (const cat of baseCats) {
        cat.files.forEach((f, idx) => {
          if (!f.s3_key) return;
          const cache = urlCacheRef.current[f.s3_key];
          if (cache && cache.expiresAt > now) return; // still valid
          pending.push({ file: f, catKey: cat.key, index: idx });
        });
      }

      // Fetch all signed URLs in parallel (no concurrency limit)
      await Promise.all(
        pending.map(async (ref) => {
          if (cancelled) return;
          try {
            const resp = await fetchObject({
              s3_key: ref.file.s3_key!,
            }).unwrap();
            const payload = resp.data;
            if (payload) {
              urlCacheRef.current[ref.file.s3_key!] = {
                previewUrl: payload.preview_url,
                downloadUrl: payload.download_url,
                expiresAt: Date.now() + (payload.expires_in || 300) * 1000,
              };
            }
          } catch {
            // ignore individual failures
          }
        }),
      );

      if (cancelled) return;
      // Build enriched categories using cache & classification.
      const enrichedCats: DocumentCategoryView[] = baseCats.map((cat) => {
        const enrichedFiles = cat.files.map((f) => {
          const cache = f.s3_key ? urlCacheRef.current[f.s3_key] : undefined;
          const previewUrl = cache?.previewUrl || f.url;
          const downloadUrl = cache?.downloadUrl;
          const kind = classifyKind(previewUrl || f.name);
          return {
            ...f,
            previewUrl,
            downloadUrl,
            expiresIn: cache
              ? Math.max(0, (cache.expiresAt - Date.now()) / 1000)
              : undefined,
            kind,
            url: previewUrl, // default url -> preview
          };
        });

        // First-file PDF thumbnail generation (done synchronously per category for simplicity)
        const first = enrichedFiles[0];
        if (first && first.kind === "pdf" && first.previewUrl) {
          // We'll kick off thumbnail generation but not block other categories; wrap in IIFE
          (async () => {
            try {
              const blobResp = await fetch(first.previewUrl!);
              const blob = await blobResp.blob();
              const fileObj = new File(
                [blob],
                first.name || `${first.s3_key || "file"}.pdf`,
                { type: blob.type || "application/pdf" },
              );
              const thumb = await generatePdfThumbnail(fileObj, 320);
              if (!cancelled) {
                setCategories((current) =>
                  current.map((c) => {
                    if (c.key !== cat.key) return c;
                    const nf = [...c.files];
                    const target = {
                      ...nf[0],
                      thumbnailUrl: thumb,
                      url: thumb,
                    };
                    nf[0] = target;
                    return {
                      ...c,
                      files: nf,
                      primaryPreview: {
                        kind: target.kind || "pdf",
                        url: target.thumbnailUrl || target.url,
                        s3_key: target.s3_key,
                        name: target.name,
                      },
                    };
                  }),
                );
              }
            } catch {
              /* ignore */
            }
          })();
        }

        return {
          key: cat.key,
          label: cat.label,
          files: enrichedFiles,
          count: enrichedFiles.length,
          isCustom: cat.isCustom,
          primaryPreview: enrichedFiles[0]
            ? {
                kind: (enrichedFiles[0].kind as PreviewKind) || "generic",
                url:
                  enrichedFiles[0].thumbnailUrl ||
                  enrichedFiles[0].url ||
                  enrichedFiles[0].previewUrl,
                s3_key: enrichedFiles[0].s3_key,
                name: enrichedFiles[0].name,
              }
            : undefined,
        };
      });

      setCategories(enrichedCats);
      setBuiltInCategories(enrichedCats.filter((c) => !c.isCustom));
      setCustomCategories(enrichedCats.filter((c) => c.isCustom));
      setEnriching(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [activated, data, fetchObject]);

  // Simplified: previews already enriched; these helpers now just wrap existing data.
  const generateFilePreview = useCallback(
    async (file: DocumentStructure): Promise<ResolvedPreviewMeta> => {
      return {
        s3_key: file.s3_key || "unknown",
        status: "ready",
        kind: classifyKind((file as any).previewUrl || file.url || file.name),
        url:
          (file as any).thumbnailUrl ||
          (file as any).url ||
          (file as any).previewUrl,
        originalUrl: (file as any).previewUrl || (file as any).url,
        name: file.name,
      };
    },
    [],
  );

  const ensureCategoryPreviews = useCallback(
    async (category: string): Promise<ResolvedPreviewMeta[]> => {
      const cat = categories.find((c) => c.key === category);
      if (!cat) return [];
      return Promise.all(cat.files.map((f) => generateFilePreview(f)));
    },
    [categories, generateFilePreview],
  );

  const isCustomCategory = useCallback(
    (key: string) => customCategories.some((c) => c.key === key),
    [customCategories],
  );

  const value: PropertyDocumentsContextValue = {
    categories,
    builtInCategories,
    customCategories,
    loading: firstLoad, // keep skeleton only for initial network fetch
    fetching: activated ? isFetching || enriching : false, // includes enrichment
    refetch: () => {
      rtkRefetch();
    },
    startFetching: () => {
      if (!activated) setActivated(true);
    },
    activated,
    error: isError
      ? (error as any)?.message || "Failed to load documents"
      : undefined,
    totalDocuments,
    hasAny,
    generateFilePreview,
    ensureCategoryPreviews,
    isCustomCategory,
  };

  return (
    <PropertyDocumentsContext.Provider value={value}>
      {children}
    </PropertyDocumentsContext.Provider>
  );
};

export function usePropertyDocumentsContext() {
  const ctx = useContext(PropertyDocumentsContext);
  if (!ctx)
    throw new Error(
      "usePropertyDocumentsContext must be used within PropertyDocumentsProvider",
    );
  return ctx;
}

export function useDocumentCategory(key: DocumentTypeKey) {
  const { categories } = usePropertyDocumentsContext();
  return categories.find((c) => c.key === key);
}

export function useDocumentCategorySummaries() {
  const { categories } = usePropertyDocumentsContext();
  return categories.map((c) => ({
    key: c.key,
    label: c.label,
    count: c.count,
  }));
}

/* Developer Notes:
 * 1. Wrap property detail pages with <PropertyDocumentsProvider propertyId={id}> (no 'open' prop anymore).
 * 2. Call startFetching() from the context (e.g. when a modal opens) to begin network requests.
 * 3. Until activated, categories are empty placeholders and loading/fetching are false.
 * 4. Consume categories for list/grid rendering once activated.
 * 5. On demand preview: call generateFilePreview(file); UI can inspect status & kind.
 * 6. PDF thumbnails cached in-memory by s3_key.
 * 7. customDocuments now integrated: appended after built-ins, flagged with isCustom.
 */

export default PropertyDocumentsContext;
