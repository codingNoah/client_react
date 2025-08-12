"use client";

import { Button } from "@/components/ui/button";
import { Eye, Trash2, FileText } from "lucide-react";
import type { DocumentTypeWithFiles } from "@/modules/property-listing/lib/type";

export function DocumentListView({
  items,
  previewsMap,
  onUpload,
  onPreview,
  onDeleteFirst,
}: {
  items: DocumentTypeWithFiles[];
  previewsMap: Record<string, string[]>;
  onUpload: (type: string) => void;
  onPreview: (type: string) => void;
  onDeleteFirst: (type: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 text-sm font-medium text-gray-600 pb-2 border-b">
        <div>Document Types</div>
        <div>Files</div>
      </div>

      {items.map((docType, index) => {
        const count = (previewsMap[docType.type] || []).length;
        const previewUrl = (previewsMap[docType.type] || [])[0];
        return (
          <div key={index} className="grid grid-cols-2 gap-4 py-3 border-b border-border/40">
            <div className="text-sm font-medium text-card-foreground">{docType.type}</div>
            <div className="flex items-center justify-between">
              {count > 0 ? (
                <div className="flex items-center gap-3">
                  {previewUrl ? (
                    <img src={previewUrl} alt={`${docType.type} preview`} className="h-7 w-9 shrink-0 rounded-md object-cover border" />
                  ) : (
                    <div className="h-7 w-9 shrink-0 rounded-md bg-muted flex items-center justify-center">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="relative max-w-[60%]">
                    <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs text-card-foreground/90">
                      <span className="truncate max-w-[32ch]">
                        {docType.files[0]?.name || `${docType.type} file`}
                      </span>
                    </span>
                    {count > 1 && (
                      <span className="ml-2 align-middle rounded-full bg-muted text-muted-foreground text-[10px] px-2 py-0.5">
                        {count - 1}+
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-muted-foreground text-xs">No files</div>
              )}
              <div className="flex items-center gap-1">
                <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => onPreview(docType.type)}>
                  <Eye className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-destructive/80"
                  onClick={() => onDeleteFirst(docType.type)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
                <Button type="button" variant="outline" size="sm" className="ml-2 bg-transparent" onClick={() => onUpload(docType.type)}>
                  Upload
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

