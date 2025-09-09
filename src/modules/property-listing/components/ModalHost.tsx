"use client";

import { usePageModal } from "@/modules/property-listing/context/PropertyModalContext";
// host modals opened via PropertyModalContext

// Direct imports (removed lazy loading)
import PropertyDetailModal from "@/modules/property-listing/components/modals/PropertyDetailModal";
import { ImageGalleryDialog as ImageGallery } from "@/modules/property-listing/components/ImageGalleryDialog";
import ImageGalleryModal from "@/modules/property-listing/components/modals/ImageGalleryModal";
import { PresentationsModal as PresentationModal } from "@/modules/property-listing/components/modals/PresentationModal";
import { DealStructureModal } from "@/modules/property-listing/components/property-detail-forms/DealStructure";
import { UploadDocumentsModal } from "@/modules/property-listing/components/property-detail-forms/UploadDocuments";
import MemberPermissionModal from "@/modules/property-listing/components/modals/MemberPermissionModal";
import ReportDataReviewModal from "@/modules/property-listing/components/modals/ReportDataReviewModal";

interface ModalHostProps {
  propertyID: string;
  ownerID?: string;
}

import AddMemberModal from "@/modules/property-listing/components/modals/AddMemberModal";
import PublishPreviewModal from "@/modules/property-listing/components/publish-preview/PublishPreviewModal";

export function ModalHost({
  sharedPropertyUsers,
  propertyID,
  ownerID,
}: ModalHostProps) {
  const { stack, closeModal } = usePageModal();
  if (!stack.length) return null;

  return (
    <>
      {stack.map((modal, idx) => {
        const onOpenChange = (open: boolean) => {
          if (!open) closeModal(modal.id);
        };
        switch (modal.id) {
          case "property-detail": {
            const payload = (modal.payload as
              | { propertyId: string }
              | undefined) || { propertyId: "" };
            return (
              <PropertyDetailModal
                key={`modal-${idx}-${modal.id}`}
                open
                onOpenChange={onOpenChange}
                payload={payload}
              />
            );
          }
          case "image-gallery": {
            return (
              <ImageGallery
                key={`modal-${idx}-${modal.id}`}
                open
                onOpenChange={onOpenChange}
                images={[]}
              />
            );
          }
          case "image-gallery-update": {
            return (
              <ImageGalleryModal
                key={`modal-${idx}-${modal.id}`}
                open
                onOpenChange={onOpenChange}
              />
            );
          }
          case "deal-structure": {
            return (
              <DealStructureModal
                key={`modal-${idx}-${modal.id}`}
                open
                onOpenChange={onOpenChange}
              />
            );
          }
          case "presentations": {
            return (
              <PresentationModal
                key={`modal-${idx}-${modal.id}`}
                open
                onOpenChange={onOpenChange}
              />
            );
          }
          case "upload-documents": {
            return (
              <UploadDocumentsModal
                key={`modal-${idx}-${modal.id}`}
                open
                onOpenChange={onOpenChange}
              />
            );
          }
          case "member-permission": {
            return (
              <MemberPermissionModal
                key={`modal-${idx}-${modal.id}`}
                open
                onOpenChange={onOpenChange}
                propertyID={propertyID}
                ownerID={ownerID || ""}
              />
            );
          }
          case "report-data-review": {
            return (
              <ReportDataReviewModal
                key={`modal-${idx}-${modal.id}`}
                open
                onOpenChange={onOpenChange}
              />
            );
          }
          case "add-member": {
            return (
              <Suspense fallback={null} key={`modal-${idx}-${modal.id}`}>
                <AddMemberModal
                  ownerID={ownerID || ""}
                  propertyID={propertyID}
                  open
                  onOpenChange={onOpenChange}
                />
              </Suspense>
            );
          }
          case "publish-preview": {
            return (
              <PublishPreviewModal
                key={`modal-${idx}-${modal.id}`}
                open
                onOpenChange={onOpenChange}
              />
            );
          }
          default:
            return null;
        }
      })}
    </>
  );
}
