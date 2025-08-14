import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payload?: { propertyId?: string } | null;
};

const PresentationModal: React.FC<Props> = ({ open, onOpenChange }) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="bg-card text-card-foreground w-[96vw] sm:w-[80vw] lg:w-[60vw] max-w-none !max-h-[90vh] overflow-hidden !flex !flex-col p-4 sm:p-6">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 mb-4">
          <DialogTitle className="text-xl font-semibold">Presentations</DialogTitle>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0">
              <X className="h-4 w-4" />
            </Button>
          </DialogClose>
        </DialogHeader>
        <div className="flex-1 overflow-auto">
          <div className="rounded-lg border p-6 text-sm text-muted-foreground">
            This is a placeholder for the Presentation Modal content.
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PresentationModal;
