"use client";

import { useMemo, useState, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Download, ExternalLink } from "lucide-react";
import type { DocumentCategoryView } from "@/modules/property-listing/context/PropertyDocumentsContext";

type EnrichedFile = DocumentCategoryView["files"][number];

interface SingleDocumentViewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  url?: string | null;
  file?: EnrichedFile | null;
}

export function SingleDocumentViewModal({
  open,
  onOpenChange,
  title,
  url,
  file,
}: SingleDocumentViewModalProps) {
  const [embedError, setEmbedError] = useState(false);

  const effective = useMemo(() => {
    if (file) return file;
    if (url) {
      return {
        s3_key: "inline",
        name: title || "Document",
        url,
        previewUrl: url,
        kind: undefined,
      } as EnrichedFile;
    }
    return null;
  }, [file, url, title]);

  const kind =
    effective?.kind ||
    (effective?.url ? inferKindFallback(effective.url) : undefined);
  const displayName = effective?.name || title || "Document";
  const previewUrl = effective?.previewUrl || effective?.url || null;
  const downloadUrl =
    effective?.downloadUrl ||
    effective?.previewUrl ||
    effective?.url ||
    undefined;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) setEmbedError(false);
        onOpenChange(v);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="!bg-card !flex h-[80dvh] !max-h-[90vh] min-w-screen !flex-col overflow-hidden !p-0 md:min-w-[80vw] lg:min-w-[60vw]"
      >
        <DialogHeader className="border-border !m-0 flex w-full flex-row items-center justify-between gap-3 border-b !p-4 text-left">
          <DialogTitle className="truncate" title={displayName}>
            {displayName}
          </DialogTitle>
          <div className="flex items-center gap-1">
            {/* {previewUrl && (
              <Button asChild size="sm" variant="ghost" className="h-7 px-2">
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open in new tab"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
            )} */}
            {downloadUrl && (
              <Button asChild size="sm" variant="ghost" className="h-7 px-2">
                <a href={downloadUrl} download title="Download">
                  <Download className="h-4 w-4" />
                </a>
              </Button>
            )}
            <DialogClose asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogClose>
          </div>
        </DialogHeader>
        <div className="bg-muted/20 flex-1 overflow-hidden">
          {!effective && (
            <div className="text-muted-foreground p-6 text-sm">
              No document selected.
            </div>
          )}
          {effective && (
            <ViewerSurface
              key={effective.s3_key}
              kind={kind}
              url={previewUrl}
              downloadUrl={downloadUrl}
              onError={() => setEmbedError(true)}
              embedError={embedError}
            />
          )}
        </div>
        <div className="border-border/50 flex justify-end border-t px-4 py-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ViewerSurface({
  kind,
  url,
  downloadUrl,
  onError,
  embedError,
}: {
  kind?: string;
  url: string | null;
  downloadUrl?: string;
  onError: () => void;
  embedError: boolean;
}) {
  const handleError = useCallback(() => {
    onError();
  }, [onError]);

  if (!url) {
    return (
      <div className="text-muted-foreground p-6 text-sm">
        No preview available.
      </div>
    );
  }

  // Use iframe for almost everything now (images, videos, etc.)
  // Keep Google Docs viewer only for pdf / doc types to ensure better rendering.
  const isDocLike = kind === "pdf" || kind === "document" || kind === "generic";

  if (!embedError) {
    const src = isDocLike
      ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(
          url,
        )}`
      : url;

    return (
      <iframe
        src={src}
        className="h-full w-full bg-white"
        title="document"
        onError={handleError}
        // Allow media playback inside iframe (videos, etc.)
        allow="autoplay; clipboard-read; clipboard-write; encrypted-media;"
      />
    );
  }

  return (
    <div className="text-muted-foreground space-y-3 p-6 text-sm">
      <div>Could not embed this document.</div>
      {downloadUrl && (
        <Button asChild size="sm">
          <a href={downloadUrl} target="_blank" rel="noopener noreferrer">
            Open in new tab
          </a>
        </Button>
      )}
    </div>
  );
}

function inferKindFallback(path: string): string | undefined {
  const lower = path.toLowerCase();
  if (/\.(png|jpe?g|gif|webp|svg|avif)(\?|$)/.test(lower)) return "image";
  if (/\.(mp4|mov|webm|mkv|avi)(\?|$)/.test(lower)) return "video";
  if (/\.pdf(\?|$)/.test(lower)) return "pdf";
  if (/\.(docx?|rtf)(\?|$)/.test(lower)) return "document";
  return undefined;
}
