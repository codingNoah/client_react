"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Eye, Trash2 } from "lucide-react";

export function DocumentsPreviewModal({
  open,
  onOpenChange,
  documentType,
  previews,
  onView,
  onDelete,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentType: string;
  previews: string[];
  onView: (index: number) => void;
  onDelete: (index: number) => void;
}) {
  return (
    <Dialog modal={false} open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!w-[80vw] sm:!max-w-[80vw] max-w-none !max-h-[85vh] overflow-hidden !flex !flex-col">
        <DialogHeader>
          <DialogTitle>View Documents</DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-auto p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {previews.map((url, idx) => (
              <div key={`${url}-${idx}`} className="relative rounded-xl border bg-card p-2">
                <img src={url} alt={`${documentType} ${idx + 1}`} className="w-full h-[340px] object-contain" />
                <div className="absolute inset-x-1 bottom-3 flex items-center justify-center gap-2 rounded-lg bg-black/60 p-2">
                  <Button type="button" size="sm" variant="ghost" className="text-white" onClick={() => onView(idx)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button type="button" size="sm" variant="ghost" className="text-red-300" onClick={() => onDelete(idx)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {previews.length === 0 && (
              <div className="text-muted-foreground">No files uploaded for this type yet.</div>
            )}
          </div>
        </div>
        <div className="flex justify-end px-4 pb-3">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

