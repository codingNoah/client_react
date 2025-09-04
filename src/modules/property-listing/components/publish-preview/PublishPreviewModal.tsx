import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PINNED_SOLD_COMPS,
  PINNED_SHORT_TERM_RENTAL,
  PINNED_COLIVING,
  PINNED_LONG_TERM_RENTAL,
  PINNED_AFFORDABLE_HOUSING,
} from "@/modules/property-listing/lib/propertyDetailData";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DealStructurePreview } from "./DealStructurePreview";
import GalleryPreview from "./GalleryPreview";
import PreviewSectionContainer from "./PreviewSectionContainer";
import { PropertyDetailPreview } from "./PropertyDetailPreview";
import AdditionalInfoPreview from "./AdditionalInfoPreview";
import PropertyLocation from "../PropertyLocation";
import PropertyAccordion from "@/components/shared/PropertyAccordion";
import { PublishAgreement } from "./PublishAgreement";
import { DemographicAccordion } from "@/components/shared/DemographicAccordion";
import { usePropertyData } from "../../context/usePropertyData";
import { useEffect } from "react";
import { usePropertyDealStructureContext } from "../../context/PropertyDealStructureContext";
import { usePageModal } from "../../context/PropertyModalContext";
import PublishDocumentPreview from "./PublishDocumentPreview";

export default function PublishPreviewModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const handleEditComps = (compType: string) => {
    console.log(`Edit Comps clicked for: ${compType}`);
    // TODO: Implement edit comps functionality
  };
  const handleEditDemographics = () => {
    console.log("Edit Demographics clicked");
    // TODO: Implement edit demographics functionality
  };

  const {
    data: propertyDataValue,
    getPreviews,
    imagePreviews,
  } = usePropertyData();

  useEffect(() => {
    getPreviews();
  }, [getPreviews, propertyDataValue]);

  const { dealStructure } = usePropertyDealStructureContext();

  const { openModal: _openModal, pushModal } = usePageModal();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card min-w-[100vw] p-4 md:min-w-[80vw] lg:min-w-[60vw]">
        <DialogHeader>
          <DialogTitle>Publishing Preview</DialogTitle>
          <PropertyLocation />
        </DialogHeader>

        <ScrollArea className="max-h-[80dvh]">
          <div className="flex flex-col gap-4">
            <PreviewSectionContainer
              title="Gallery"
              onEdit={() => {
                pushModal("image-gallery-update");
              }}
            >
              <GalleryPreview
                images={imagePreviews.map((img) => img.previewUrl || "")}
              />
            </PreviewSectionContainer>
            <PreviewSectionContainer
              title="Property Details"
              onEdit={() => {
                pushModal("property-detail");
              }}
            >
              <PropertyDetailPreview propertyData={propertyDataValue} />
            </PreviewSectionContainer>
            <PreviewSectionContainer
              title="Deal Structure"
              onEdit={() => {
                pushModal("deal-structure");
              }}
            >
              <DealStructurePreview dealStructure={dealStructure} />
            </PreviewSectionContainer>
            <PropertyAccordion
              title="Sold Comps"
              comps={PINNED_SOLD_COMPS}
              defaultExpanded={true}
              onEditComps={() => handleEditComps("Sold Comps")}
            />

            {/* Short Term Rental Accordion */}
            <PropertyAccordion
              title="Short Term Rental"
              comps={PINNED_SHORT_TERM_RENTAL}
              onEditComps={() => handleEditComps("Short Term Rental")}
            />

            {/* Co-Living Accordion */}
            <PropertyAccordion
              title="Co-Living"
              comps={PINNED_COLIVING}
              onEditComps={() => handleEditComps("Co-Living")}
            />

            {/* Long Term Rental Accordion */}
            <PropertyAccordion
              title="Long Term Rental"
              comps={PINNED_LONG_TERM_RENTAL}
              onEditComps={() => handleEditComps("Long Term Rental")}
            />

            {/* Affordable Housing Accordion */}
            <PropertyAccordion
              title="Affordable Housing"
              comps={PINNED_AFFORDABLE_HOUSING}
              onEditComps={() => handleEditComps("Affordable Housing")}
            />
            {/* Demographics Accordion */}
            <DemographicAccordion
              title="Demographics"
              defaultExpanded={false}
              onEditDemographics={handleEditDemographics}
            />

            <PreviewSectionContainer
              title="Additional Information"
              onEdit={() => {
                pushModal("property-detail");
              }}
            >
              <AdditionalInfoPreview propertyData={propertyDataValue} />
            </PreviewSectionContainer>
            <PreviewSectionContainer
              title="Documents"
              onEdit={() => {
                pushModal("upload-documents");
              }}
            >
              <PublishDocumentPreview />
            </PreviewSectionContainer>
            <PublishAgreement />
          </div>
        </ScrollArea>
        <DialogFooter className="gap-3 p-2">
          <div className="flex w-full items-center justify-between">
            <div className="flex">
              <Button>Start Property Thread</Button>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
              <Button variant="ghost" className="order-2 sm:order-1">
                Cancel
              </Button>
              <Button className="order-1 sm:order-2">Publish</Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
