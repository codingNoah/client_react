"use client";

import { Button } from "@/components/ui/button";
import { Eye, Trash2, FileText, Upload, Download } from "lucide-react";
import { cn } from "@/lib/utils";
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
 
  const getFileName = (docType: DocumentTypeWithFiles) => {
    if (docType.files && docType.files.length > 0 && docType.files[0]?.name) {
      return docType.files[0].name;
    }
    return `${docType.type} file`;
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 !mb-0 gap-4 text-[0.875rem] font-[700] bg-[#F2F4F7] text-card-foreground rounded-tl-xl rounded-tr-xl px-4 py-4 border-b">
        <div className="col-span-1 w-1/2 ml-3">Document Types</div>
        <div className="col-span-2">Files</div>
      </div>

      {items.length === 0 ? (
        <div className="text-center text-muted-foreground py-8 border rounded-b-xl">
          No document types available.
        </div>
      ) : (
        items.map((docType, index) => {
          const count = Array.isArray(previewsMap[docType.type]) ? previewsMap[docType.type].length : 0;
          const previewUrl = Array.isArray(previewsMap[docType.type]) ? previewsMap[docType.type][0] : undefined;
          return (
            <div
              key={docType.type || index}
              className="grid grid-cols-3 py-3  !mb-0 border-r border-l border-b border-[#E4E7EC] items-center"
            >
              <div className="col-span-1 ml-[1.75rem] w-1/2 text-sm font-medium text-card-foreground !mb-0 break-words">
                {docType.type || <span className="italic text-muted-foreground">Unknown</span>}
              </div>
              <div className="col-span-2 flex items-center justify-between">
                {count > 0 ? (
                  <div className="flex items-center gap-3 min-w-0">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt={`${docType.type} preview`}
                        className="h-9 w-9 shrink-0 rounded-md object-cover border"
                        onError={e => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="h-7 w-9 shrink-0 rounded-md bg-muted flex items-center justify-center">
                        <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                    )}
                    <div className="relative max-w-[60%] min-w-0">
                      <span className="inline-flex items-center gap-2 rounded-[1.625rem]  bg-muted text-sm text-card-foreground/90">
                        <span className="truncate max-w-[32ch] leading-5 px-2 py-1">
                          {getFileName(docType)}
                        </span>
                      </span>
                      {count > 1 && (
                        <span className="ml-2 align-middle rounded-full bg-muted text-muted-foreground text-sm px-2 py-1">
                          {count - 1}+
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-muted-foreground text-xs"></div>
                )}
                 <div className="flex items-center gap-1 mr-3">
                   <Button
                     type="button"
                     variant="ghost"
                     size="sm"
                     className={cn("h-7 w-7 p-0", count === 0 && "text-muted-foreground/50")}
                     disabled={count === 0}
                   >
                     <Download className="h-3.5 w-3.5" />
                   </Button>
                   <Button
                     type="button"
                     variant="ghost"
                     size="sm"
                     className={cn("h-7 w-7 p-0", count === 0 && "text-muted-foreground/50")}
                     onClick={() => onPreview(docType.type)}
                     aria-label={`Preview ${docType.type}`}
                     disabled={count === 0}
                   >
                     <Eye className="h-3.5 w-3.5" />
                   </Button>
                   <Button
                     type="button"
                     variant="ghost"
                     size="sm"
                     className={cn("h-7 w-7 p-0", count === 0 ? "text-muted-foreground/50" : "text-destructive/80")}
                     onClick={() => onDeleteFirst(docType.type)}
                     aria-label={`Delete first file of ${docType.type}`}
                     disabled={count === 0}
                   >
                     <Trash2 className="h-3.5 w-3.5" />
                   </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="ml-2 bg-[#D9E9FF] px-2 py-4"
                    onClick={() => onUpload(docType.type)}
                    aria-label={`Upload file to ${docType.type}`}
                  >
                    Upload
                    <Upload className="h-4 w-4"/>
                  </Button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}