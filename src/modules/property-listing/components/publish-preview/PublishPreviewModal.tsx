import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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

export default function PublishPreviewModal() {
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
    isLoading: isLoadingPropertyData,
    getPreviews,

    imagePreviews,
  } = usePropertyData();

  useEffect(() => {
    getPreviews();
  }, [getPreviews, propertyDataValue]);

  return (
    <Dialog>
      <DialogTrigger>Open preview</DialogTrigger>

      <DialogContent className="bg-card min-w-[100vw] p-4 md:min-w-[80vw] lg:min-w-[60vw]">
        <DialogHeader>
          <DialogTitle>Publishing Preview</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[80dvh]">
          <div className="flex flex-col gap-4">
            <PropertyLocation />
            <PreviewSectionContainer title="Gallery" onEdit={() => {}}>
              <GalleryPreview
                images={imagePreviews.map((img) => img.previewUrl || "")}
              />
            </PreviewSectionContainer>
            <PreviewSectionContainer title="Property Details" onEdit={() => {}}>
              <PropertyDetailPreview propertyData={propertyDataValue} />
            </PreviewSectionContainer>
            <PreviewSectionContainer title="Deal Structure" onEdit={() => {}}>
              <DealStructurePreview />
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
              onEdit={() => {}}
            >
              <AdditionalInfoPreview />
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
