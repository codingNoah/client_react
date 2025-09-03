"use client";

import { useEffect, useState, useMemo } from "react";
import { usePropertyDocumentsContext } from "@/modules/property-listing/context/PropertyDocumentsContext";
import { DocumentCard } from "@/modules/property-listing/components/property-detail-forms/components/DocumentCard";
import { DocumentsPreviewModal } from "@/modules/property-listing/components/property-detail-forms/components/DocumentsPreviewModal";
import { SingleDocumentViewModal } from "@/modules/property-listing/components/property-detail-forms/components/SingleDocumentViewModal";
import { Skeleton } from "@/components/ui/skeleton";

export default function PublishDocumentPreview() {
  const docsCtx = usePropertyDocumentsContext();
  const { categories, loading, startFetching, activated } = docsCtx;
  const [multiCategoryKey, setMultiCategoryKey] = useState<string | null>(null);
  const [singleFile, setSingleFile] = useState<any | null>(null);

  useEffect(() => {
    if (!activated) startFetching();
  }, [activated, startFetching]);

  const populated = useMemo(
    () => categories.filter((c) => c.count > 0),
    [categories],
  );

  const handleOpen = (categoryKey: string) => {
    const cat = categories.find((c) => c.key === categoryKey);
    if (!cat) return;
    if (cat.files.length === 1) {
      setSingleFile(cat.files[0]);
    } else if (cat.files.length > 1) {
      setMultiCategoryKey(categoryKey);
    }
  };

  return (
    <div className="space-y-6">
      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      )}
      {!loading && populated.length === 0 && (
        <div className="text-muted-foreground text-sm">
          No documents uploaded.
        </div>
      )}
      {!loading && populated.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {populated.map((cat) => {
            const first = cat.files[0];
            const previewUrl =
              first?.thumbnailUrl || first?.url || first?.previewUrl;
            return (
              <DocumentCard
                key={cat.key}
                title={cat.label}
                onUpload={() => {}}
                onPreview={() => handleOpen(cat.key)}
                onDelete={() => {}}
                previewUrl={previewUrl}
                count={cat.count}
                readOnly
              />
            );
          })}
        </div>
      )}

      {multiCategoryKey && (
        <DocumentsPreviewModal
          open={!!multiCategoryKey}
          onOpenChange={() => setMultiCategoryKey(null)}
          documentType={
            categories.find((c) => c.key === multiCategoryKey)?.label ||
            "Documents"
          }
          previews={(
            categories.find((c) => c.key === multiCategoryKey)?.files || []
          ).map((f) => f.thumbnailUrl || f.url || f.previewUrl || "")}
          onView={(idx) => {
            const cat = categories.find((c) => c.key === multiCategoryKey);
            const file = cat?.files[idx];
            if (file) setSingleFile(file);
          }}
          onDelete={() => {}}
          readOnly
        />
      )}

      {singleFile && (
        <SingleDocumentViewModal
          open={!!singleFile}
          onOpenChange={() => setSingleFile(null)}
          file={singleFile}
          title={singleFile?.name}
        />
      )}
    </div>
  );
}
