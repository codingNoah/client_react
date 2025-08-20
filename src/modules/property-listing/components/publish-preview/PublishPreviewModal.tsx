import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import React from "react";
import { PropertyDetail } from "../PropertyDetail";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DealStructurePreview } from "./DealStructurePreview";
import GalleryPreview from "./GalleryPreview";
import PreviewSectionContainer from "./PreviewSectionContainer";
import { PropertyDetailPreview } from "./PropertyDetailPreview";
import AdditionalInfoPreview from "./AdditionalInfoPreview";
import PropertyLocation from "../PropertyLocation";

export default function PublishPreviewModal() {
  return (
    <Dialog>
      <DialogTrigger>Open preview</DialogTrigger>

      <DialogContent className="bg-card min-w-[100vw] md:min-w-[80vw] lg:min-w-[60vw]">
        <DialogHeader>
          <DialogTitle>Publishing Preview</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[80dvh]">
          <div className="flex flex-col gap-4">
            <PropertyLocation />
            <PreviewSectionContainer title="Gallery" onEdit={() => {}}>
              <GalleryPreview />
            </PreviewSectionContainer>
            <PreviewSectionContainer title="Property Details" onEdit={() => {}}>
              <PropertyDetailPreview />
            </PreviewSectionContainer>
            <PreviewSectionContainer title="Deal Structure" onEdit={() => {}}>
              <DealStructurePreview />
            </PreviewSectionContainer>
            <PreviewSectionContainer
              title="Additional Information"
              onEdit={() => {}}
            >
              <AdditionalInfoPreview />
            </PreviewSectionContainer>
          </div>
        </ScrollArea>
        <DialogFooter className="gap-3 px-4 pt-2 pb-4 sm:px-6 sm:pb-6">
          <div className="flex flex-1" />
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
            <Button variant="ghost" className="order-2 sm:order-1">
              Cancel
            </Button>
            <Button className="order-1 sm:order-2">Publish</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
