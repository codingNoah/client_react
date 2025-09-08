import { Button } from "@/components/ui/button";
import { Eye, Trash2, FileText, Upload, Download } from "lucide-react";
import { cn } from "@/lib/utils";
// Generic list view now supports both built-in and custom categories (string keys)
export function DocumentListView({
  categories,
  onUpload,
  onPreview,
  onDeleteFirst,
}: {
  categories: {
    key: string;
    label: string;
    count: number;
    previewUrl?: string;
    isCustom?: boolean;
  }[];
  onUpload: (key: string) => void;
  onPreview: (key: string) => void;
  onDeleteFirst: (key: string) => void;
}) {
  const getFileName = (label: string) => `${label} file`;

  return (
    <div className="space-y-4">
      <div className="bg-accent text-card-foreground !mb-0 grid grid-cols-3 gap-4 rounded-tl-xl rounded-tr-xl border-b px-4 py-4 text-[0.875rem] font-[700]">
        <div className="col-span-1 ml-3 w-1/2 text-nowrap">Document Types</div>
        <div className="col-span-2">Files</div>
      </div>

      {categories.length === 0 ? (
        <div className="text-muted-foreground rounded-b-xl border py-8 text-center">
          No document types available.
        </div>
      ) : (
        categories.map((c) => {
          const { key, label, count, previewUrl } = c;
          return (
            <div
              key={key}
              className="border-border !mb-0 grid grid-cols-3 items-center border-r border-b border-l py-3"
            >
              <div className="text-muted-foreground col-span-1 !mb-0 ml-[1.75rem] w-1/2 text-sm font-medium text-nowrap break-words">
                {label || (
                  <span className="text-muted-foreground italic">Unknown</span>
                )}
              </div>
              <div className="col-span-2 flex items-center justify-between">
                {count > 0 ? (
                  <div className="flex min-w-0 items-center gap-3">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt={`${label} preview`}
                        className="h-9 w-9 shrink-0 rounded-md border object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="bg-muted flex h-7 w-9 shrink-0 items-center justify-center rounded-md">
                        <FileText className="text-muted-foreground h-3.5 w-3.5" />
                      </div>
                    )}
                    <div className="relative max-w-[60%] min-w-0">
                      <span className="bg-muted text-card-foreground/90 inline-flex items-center gap-2 rounded-[1.625rem] text-sm">
                        <span className="max-w-[32ch] truncate px-2 py-1 leading-5 text-nowrap">
                          {getFileName(label)}
                        </span>
                      </span>
                      {count > 1 && (
                        <span className="bg-muted text-muted-foreground ml-2 rounded-full px-2 py-1 align-middle text-sm">
                          {count - 1}+
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-muted-foreground text-xs"></div>
                )}
                <div className="mr-3 flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "h-7 w-7 p-0",
                      count === 0 && "text-muted-foreground/50",
                    )}
                    disabled={count === 0}
                  >
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "h-7 w-7 p-0",
                      count === 0 && "text-muted-foreground/50",
                    )}
                    onClick={() => onPreview(key)}
                    aria-label={`Preview ${label}`}
                    disabled={count === 0}
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "h-7 w-7 p-0",
                      count === 0
                        ? "text-muted-foreground/50"
                        : "text-destructive/80",
                    )}
                    onClick={() => onDeleteFirst(key)}
                    aria-label={`Delete first file of ${label}`}
                    disabled={count === 0}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="ml-2 bg-[#D9E9FF] px-2 py-4"
                    onClick={() => onUpload(key)}
                    aria-label={`Upload file to ${label}`}
                  >
                    Upload
                    <Upload className="h-4 w-4" />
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
