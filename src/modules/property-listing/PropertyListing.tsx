import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  FileScan,
  FileText,
  FrameIcon,
  Handshake,
  MapPin,
  Presentation,
  Route,
} from "lucide-react";
import { PropertyDetail } from "./components/PropertyDetail";
import { DealStructureModal } from "./components/property-detail-forms/DealStructure";
import { UploadDocumentsModal } from "./components/property-detail-forms/UploadDocuments";
import { useState } from "react";
export function PropertyListing() {
  const [isDealStructureModalOpen, setIsDealStructureModalOpen] = useState(false);
  const [isUploadDocumentsModalOpen, setIsUploadDocumentsModalOpen] = useState(false);
  return (
    <div className="property-listing-page flex flex-col gap-4">
      <Card className="main-top-listing flex flex-row gap-4 border-none p-4 shadow-none">
        <div className="gallery-left-side flex flex-4/12 flex-col gap-4">
          <div className="property-location w-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="h-6 w-6 text-red-600" />
                <span className="text-primary text-sm font-semibold">
                  123 Main st. Springfield IL 54186
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon">
                  <FileScan className="text-primary h-6 w-6" />
                </Button>
                <Button variant="ghost" size="icon">
                  <FrameIcon className="text-primary h-6 w-6" />
                </Button>
              </div>
            </div>
          </div>
          <div className="property-gallery-detail">
            <div className="gallery-image flex h-96 w-full items-center justify-center bg-gray-200">
              Gallery Image Placeholder
            </div>
          </div>
          <div className="shared-with-people">
            <div className="flex h-10 w-full items-center justify-center bg-gray-200">
              Shared With People Placeholder
            </div>
          </div>
          <div className="property-notes">
            <div className="flex h-80 w-full items-center justify-center bg-gray-200">
              Property Notes Placeholder
            </div>
          </div>
        </div>
        <div className="property-detail-right-side flex flex-8/12 flex-col gap-4">
          <div className="property-action-buttons flex items-center justify-between">
            <span className="text-muted-foreground text-sm">
              Saved 2 Minutes Ago
            </span>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => setIsDealStructureModalOpen(true)}>
                <Handshake className="mr-2 h-4 w-4" /> Deal Structure
              </Button>
              <Button variant="secondary" onClick={() => setIsUploadDocumentsModalOpen(true)}>
                <FileText className="mr-2 h-4 w-4" /> Documents
              </Button>
              <Button variant="secondary">
                <Route className="mr-2 h-4 w-4" /> Deal Tracker
              </Button>
              <Button variant="secondary">
                <Presentation className="mr-2 h-4 w-4" /> Presentations
              </Button>
              <Button>Publish</Button>
            </div>
          </div>
          <div className="property-detail-data flex-1">
            <PropertyDetail />
          </div>
        </div>
      </Card>
      <div className="underwriting-bottom-section">
        <Card className="p-4">
          <div className="flex h-[90vh] w-full items-center justify-center bg-gray-100">
            Comps & Underwriting Section Placeholder
          </div>
        </Card>
      </div>
      <DealStructureModal open={isDealStructureModalOpen} onOpenChange={setIsDealStructureModalOpen} />
      <UploadDocumentsModal open={isUploadDocumentsModalOpen} onOpenChange={setIsUploadDocumentsModalOpen} />
    </div>
  );
}
