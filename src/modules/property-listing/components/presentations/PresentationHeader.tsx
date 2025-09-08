"use client";

import { Button } from "@/components/ui/button";
import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MapPin, X, Presentation as PresentationIcon } from "lucide-react";

export function PresentationHeader({ onClose }: { onClose: () => void }) {
  return (
    <DialogHeader className="px-6 py-3 border-b">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <PresentationIcon className="h-6 w-6" />
          <div>
            <DialogTitle className="text-xl font-semibold">Presentations</DialogTitle>
            <div className="flex items-center gap-1 text-sm font-[500] text-muted-foreground mt-1">
              <MapPin className="h-4 w-4 text-destructive" />
              <span className="text-[1rem]">123 Main St, Springfield IL 54186</span>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>
    </DialogHeader>
  );
}

