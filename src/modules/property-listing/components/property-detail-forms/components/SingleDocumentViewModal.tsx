"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function SingleDocumentViewModal({
  open,
  onOpenChange,
  title,
  url,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  url: string | null;
}) {
  return (
    <Dialog modal={false} open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!w-[90vw] sm:!max-w-[90vw] max-w-none !max-h-[90vh] overflow-hidden !flex !flex-col">
        <DialogHeader>
          <DialogTitle>View Document</DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-auto p-4">
          {url ? (
            <img src={url} alt={title} className="w-full h-auto object-contain" />
          ) : (
            <div className="text-muted-foreground">No document selected.</div>
          )}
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

