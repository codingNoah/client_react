import { useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, FileText, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function UploadDropzoneDialog({
  open,
  documentType,
  onOpenChange,
  onDone,
}: {
  open: boolean;
  documentType: string;
  onOpenChange: (open: boolean) => void;
  onDone: (file: File) => void;
}) {
  const [dragActive, setDragActive] = useState(false);
  type LocalUpload = { id: string; file: File; progress: number; isUploading: boolean };
  const [localUploads, setLocalUploads] = useState<LocalUpload[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const startUploadForFiles = (files: File[]) => {
    const newEntries: LocalUpload[] = files.map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      file,
      progress: 0,
      isUploading: true,
    }));

    setLocalUploads((prev) => [...prev, ...newEntries]);

    newEntries.forEach((entry) => {
      const interval = setInterval(() => {
        setLocalUploads((prev) => {
          const next = prev.map((u) => {
            if (u.id !== entry.id) return u;
            const nextProgress = Math.min(u.progress + Math.random() * 20, 100);
            return { ...u, progress: nextProgress, isUploading: nextProgress < 100 };
          });

          const finished = next.find((u) => u.id === entry.id && u.progress >= 100);
          if (finished) {
            clearInterval(interval);
            // Notify parent for the completed file
            onDone(entry.file);
          }
          return next;
        });
      }, 200);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      startUploadForFiles(Array.from(files));
    }
  };

  const hasActiveUploads = useMemo(() => localUploads.some((u) => u.isUploading), [localUploads]);

  // Auto-close when all uploads (if any) have finished
  useEffect(() => {
    if (localUploads.length > 0 && !hasActiveUploads) {
      onOpenChange(false);
    }
  }, [localUploads, hasActiveUploads, onOpenChange]);

  return (
    <Dialog modal={false} open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="!w-[96vw] sm:!w-[70vw] lg:!w-[30vw] max-w-none !max-h-[80vh] min-h-[40vh] bg-card text-card-foreground p-4 sm:p-6 !flex !flex-col"
      >
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle className="text-lg font-medium">Upload "{documentType}" PDF</DialogTitle>
          <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => onOpenChange(false)}>
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className="space-y-4">
          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-8 sm:p-12 text-center transition-all",
              dragActive ? "border-blue-400 bg-blue-50" : "border-blue-300 bg-blue-50/30",
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="bg-blue-200 rounded-lg p-3 w-fit mx-auto mb-4">
              <Upload className="h-6 w-6 text-blue-600" />
            </div>
            <p className="text-gray-600 mb-4">Drag to drop Files</p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                const files = e.target.files;
                if (files && files.length > 0) {
                  startUploadForFiles(Array.from(files));
                }
              }}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            />
            <Button type="button" variant="secondary" className="bg-blue-200 hover:bg-blue-300 text-gray-700" onClick={() => fileInputRef.current?.click()}>
              Choose File
            </Button>
          </div>

          {localUploads.length > 0 && (
            <div className="space-y-3">
              {localUploads.map((u) => (
                <div
                  key={u.id}
                  className={cn(
                    "border-2 border-dashed rounded-lg p-4 transition-all relative overflow-hidden",
                    u.isUploading ? "border-blue-400" : "border-gray-300"
                  )}
                  style={{ backgroundColor: u.isUploading ? undefined : "#D9E9FF" }}
                >
                  {u.isUploading && (
                    <div
                      className="absolute left-0 top-0 h-full transition-all duration-200"
                      style={{ width: `${u.progress}%`, background: "#D9E9FF", zIndex: 0 }}
                    />
                  )}
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-500 rounded p-2">
                        <FileText className="h-5 w-5 text-white" />
                      </div>
                      <span className="text-sm font-medium text-gray-700">{u.file.name}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-destructive/50 hover:text-destructive"
                      onClick={() => {
                        setLocalUploads((prev) => prev.filter((x) => x.id !== u.id));
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-6">
          <Button  type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" variant="default" onClick={() => onOpenChange(false)} disabled={hasActiveUploads}> 
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

