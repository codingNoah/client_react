/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useContext,
  useMemo,
  useCallback,
  useRef,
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
export type PreviewKind = "image" | "pdf" | "generic";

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
  files: DocumentStructure[]; // Raw API structures
  count: number;
  primaryPreview?: {
    kind: PreviewKind;
    url?: string; // Only for immediate image previews
    s3_key?: string;
    name?: string;
  };
}

interface PropertyDocumentsContextValue {
  categories: DocumentCategoryView[];
  loading: boolean; // initial load while modal just opened & no data
  fetching: boolean; // any in-flight fetch (includes loading)
  refetch: () => void;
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
function classifyKind(urlOrName?: string): PreviewKind {
  if (!urlOrName) return "generic";
  const lower = urlOrName.toLowerCase();
  if (/(\.png|\.jpe?g|\.webp|\.gif|\.avif)$/.test(lower)) return "image";
  if (/\.pdf$/.test(lower)) return "pdf";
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
  open: boolean; // modal/state flag controlling fetch
}

export const PropertyDocumentsProvider: React.FC<ProviderProps> = ({
  propertyId,
  children,
  open,
}) => {
  const queryState = useGetPropertyDocumentsQuery(propertyId, {
    skip: !open,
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
  const firstLoad = !data && isLoading;

  // Cache ONLY generated PDF thumbnails (expensive client operation). Key: s3_key -> dataURL.
  const pdfThumbCacheRef = useRef<Record<string, string>>({});

  const categories = useMemo(
    () => normalizeDocuments(data?.data as any),
    [data],
  );
  const totalDocuments = useMemo(
    () => categories.reduce((sum, c) => sum + c.count, 0),
    [categories],
  );
  const hasAny = totalDocuments > 0;

  // Real object retrieval via mediaApi
  const [fetchObject] = useGetObjectMutation();

  const generateFilePreview = useCallback(
    async (file: DocumentStructure): Promise<ResolvedPreviewMeta> => {
      const { s3_key, url: directUrl, name } = file;
      if (!s3_key) {
        return {
          s3_key: "unknown",
          status: "error",
          kind: "generic",
          error: "Missing s3_key",
        };
      }
      const kind = classifyKind(directUrl || name);
      let originalUrl = directUrl;
      if (!originalUrl) {
        const resp = await fetchObject({ s3_key }).unwrap();
        const payload = resp.data!; // ApiResponse wrapper guarantees data on success
        originalUrl = payload.preview_url;
      }
      if (kind === "image") {
        return {
          s3_key,
          status: "ready",
          kind: "image",
          url: originalUrl,
          originalUrl,
          name,
        };
      }
      if (kind === "pdf") {
        if (pdfThumbCacheRef.current[s3_key]) {
          return {
            s3_key,
            status: "ready",
            kind: "pdf",
            url: pdfThumbCacheRef.current[s3_key],
            originalUrl,
            name,
          };
        }
        try {
          const resp = await fetch(originalUrl);
          const blob = await resp.blob();
          const fileObj = new File([blob], name || `${s3_key}.pdf`, {
            type: blob.type || "application/pdf",
          });
          const thumb = await generatePdfThumbnail(fileObj, 320);
          pdfThumbCacheRef.current[s3_key] = thumb;
          return {
            s3_key,
            status: "ready",
            kind: "pdf",
            url: thumb,
            originalUrl,
            name,
          };
        } catch (e: any) {
          return {
            s3_key,
            status: "error",
            kind: "pdf",
            originalUrl,
            name,
            error: e?.message || "PDF preview failed",
          };
        }
      }
      return { s3_key, status: "ready", kind: "generic", originalUrl, name };
    },
    [fetchObject],
  );

  const ensureCategoryPreviews = useCallback(
    async (category: DocumentTypeKey): Promise<ResolvedPreviewMeta[]> => {
      const cat = categories.find((c) => c.key === category);
      if (!cat || !cat.files.length) return [];
      return Promise.all(cat.files.map((f) => generateFilePreview(f)));
    },
    [categories, generateFilePreview],
  );

  const value: PropertyDocumentsContextValue = {
    categories,
    loading: firstLoad,
    fetching: isFetching,
    refetch: () => {
      rtkRefetch();
    },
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
 * 1. Wrap property detail pages with <PropertyDocumentsProvider propertyId={id}>.
 * 2. Consume categories for list/grid rendering.
 * 3. On demand preview: call resolvePreview(file); UI can inspect status & kind.
 * 4. Future integration: replace resolvePreview internals with RTK Query that fetches signed URL / thumbnails (cache by s3_key).
 * 5. customDocuments intentionally omitted per current requirement; easy to extend by merging dynamic entries into normalizeDocuments.
 */

export default PropertyDocumentsContext;
