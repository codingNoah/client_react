"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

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
      <DialogContent showCloseButton={false} className="!w-[96vw] sm:!w-[90vw] lg:!w-[31vw] !bg-card max-w-none !p-0 !max-h-[82vh] overflow-hidden !flex !flex-col">
        <DialogHeader className="w-full border-b border-border !m-0 !p-4 flex flex-row items-center justify-between text-left">
          <DialogTitle>View Document</DialogTitle>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0">
              <X className="h-4 w-4" />
            </Button>
          </DialogClose>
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

