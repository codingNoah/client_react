/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useContext,
  useMemo,
  useCallback,
  useState,
  useEffect,
} from "react";
import { useGetPropertyDocumentsQuery } from "@/redux/api/property/propertyApi";
import { useGetObjectMutation } from "@/redux/api/media/mediaApi";
import { generatePdfThumbnail } from "@/modules/property-listing/lib/pdfThumb";
import type {
  DocumentStructure,
  PropertyDocuments,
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

export interface DocumentCategoryView {
  key: DocumentTypeKey;
  label: string;
  // Files will be enriched with preview/download URLs and metadata after fetch.
  files: (DocumentStructure & {
    previewUrl?: string; // original preview (signed) URL
    downloadUrl?: string; // signed download URL
    expiresIn?: number; // seconds until expiry
    kind?: PreviewKind; // classified kind after enrichment
    thumbnailUrl?: string; // only for first PDF (generated image)
  })[];
  count: number;
  primaryPreview?: {
    kind: PreviewKind;
    url?: string; // image: direct; pdf: thumbnail (only first) or undefined until enrichment
    s3_key?: string;
    name?: string;
  };
}

interface PropertyDocumentsContextValue {
  categories: DocumentCategoryView[];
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
  ensureCategoryPreviews: (
    category: DocumentTypeKey,
  ) => Promise<ResolvedPreviewMeta[]>;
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

// Normalize raw API payload to view models.
function normalizeDocuments(data?: PropertyDocuments): DocumentCategoryView[] {
  if (!data) {
    return ORDERED_KEYS.map((k) => ({
      key: k,
      label: documentTypeLabels[k],
      files: [],
      count: 0,
    }));
  }
  return ORDERED_KEYS.map((key) => {
    const raw = (data as any)[key] as DocumentStructure[] | undefined;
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
    };
  });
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
  const [categories, setCategories] = useState<DocumentCategoryView[]>(() =>
    normalizeDocuments(undefined),
  );
  const totalDocuments = useMemo(
    () => categories.reduce((sum, c) => sum + c.count, 0),
    [categories],
  );
  const hasAny = totalDocuments > 0;

  // Real object retrieval via mediaApi
  const [fetchObject] = useGetObjectMutation();

  // Enrich ALL files immediately after documents are fetched & activated.
  useEffect(() => {
    let cancelled = false;
    if (!activated || !data?.data) return;
    (async () => {
      setEnriching(true);
      const baseCats = normalizeDocuments(data.data as any);
      // Provide immediate base categories (no URLs yet) so UI can render counts while enrichment continues.
      setCategories(baseCats);
      // For each file missing a url, fetch preview & download URLs
      const enrichedCats: DocumentCategoryView[] = [];
      for (const cat of baseCats) {
        const enrichedFiles: DocumentCategoryView["files"] = [];
        for (let idx = 0; idx < cat.files.length; idx++) {
          const f = cat.files[idx];
          let previewUrl = f.url; // existing direct if any
          let downloadUrl: string | undefined;
          let expiresIn: number | undefined;
          if (!previewUrl && f.s3_key) {
            try {
              const resp = await fetchObject({ s3_key: f.s3_key }).unwrap();
              const payload = resp.data;
              if (payload) {
                previewUrl = payload.preview_url;
                downloadUrl = payload.download_url;
                expiresIn = payload.expires_in;
              }
            } catch {
              // Leave as is; could add error marker later
            }
          }
          const kind = classifyKind(previewUrl || f.name);
          enrichedFiles.push({
            ...f,
            previewUrl,
            downloadUrl,
            expiresIn,
            kind,
          });
        }
        // Generate thumbnail ONLY for first PDF
        const firstFile = enrichedFiles[0];
        if (firstFile && firstFile.kind === "pdf" && firstFile.previewUrl) {
          try {
            const blobResp = await fetch(firstFile.previewUrl);
            const blob = await blobResp.blob();
            const fileObj = new File(
              [blob],
              firstFile.name || `${firstFile.s3_key || "file"}.pdf`,
              { type: blob.type || "application/pdf" },
            );
            const thumb = await generatePdfThumbnail(fileObj, 320);
            firstFile.thumbnailUrl = thumb;
            // Set url to thumbnail for primary preview usage
            firstFile.url = thumb;
          } catch {
            // ignore thumbnail errors
          }
        } else if (
          firstFile &&
          firstFile.kind === "image" &&
          firstFile.previewUrl
        ) {
          // For images set url to preview directly
          firstFile.url = firstFile.previewUrl;
        } else if (firstFile && firstFile.previewUrl) {
          // Generic or non-first PDF fallback: keep previewUrl as url for potential direct use
          firstFile.url = firstFile.previewUrl;
        }
        // For non-first files, ensure url at least points to previewUrl if available (no thumbnail generation)
        for (let i = 1; i < enrichedFiles.length; i++) {
          const ef = enrichedFiles[i];
          if (!ef.url && ef.previewUrl) {
            ef.url = ef.previewUrl;
          }
        }
        enrichedCats.push({
          key: cat.key,
          label: cat.label,
          files: enrichedFiles,
          count: enrichedFiles.length,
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
        });
      }
      if (!cancelled) setCategories(enrichedCats);
      if (!cancelled) setEnriching(false);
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
    async (category: DocumentTypeKey): Promise<ResolvedPreviewMeta[]> => {
      const cat = categories.find((c) => c.key === category);
      if (!cat) return [];
      return Promise.all(cat.files.map((f) => generateFilePreview(f)));
    },
    [categories, generateFilePreview],
  );

  const value: PropertyDocumentsContextValue = {
    categories,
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
 * 7. customDocuments intentionally omitted per current requirement; easy to extend by merging dynamic entries into normalizeDocuments.
 */

export default PropertyDocumentsContext;
