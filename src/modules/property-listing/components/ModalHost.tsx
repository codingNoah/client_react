"use client";

import React, { Suspense } from "react";
import { usePageModal } from "@/modules/property-listing/context/PropertyModalContext";
import type { SharedPropertyUsers } from "@/redux/api/property/propertyTypes";
// host modals opened via PropertyModalContext

// Code-split heavy modals
const PropertyDetailModal = React.lazy(
  () =>
    import("@/modules/property-listing/components/modals/PropertyDetailModal"),
);
const ImageGallery = React.lazy(() =>
  import("@/modules/property-listing/components/ImageGalleryDialog").then(
    (m) => ({ default: m.ImageGalleryDialog }),
  ),
);
const ImageGalleryModal = React.lazy(
  () =>
    import("@/modules/property-listing/components/modals/ImageGalleryModal"),
);
const PresentationModal = React.lazy(() =>
  import("@/modules/property-listing/components/modals/PresentationModal").then(
    (m) => ({ default: m.PresentationsModal }),
  ),
);
const DealStructureModal = React.lazy(() =>
  import(
    "@/modules/property-listing/components/property-detail-forms/DealStructure"
  ).then((m) => ({ default: m.DealStructureModal })),
);
const UploadDocumentsModal = React.lazy(() =>
  import(
    "@/modules/property-listing/components/property-detail-forms/UploadDocuments"
  ).then((m) => ({ default: m.UploadDocumentsModal })),
);

const MemberPermissionModal = React.lazy(
  () =>
    import(
      "@/modules/property-listing/components/modals/MemberPermissionModal"
    ),
);
const ReportDataReviewModal = React.lazy(
  () =>
    import(
      "@/modules/property-listing/components/modals/ReportDataReviewModal"
    ),
);

interface ModalHostProps {
  sharedPropertyUsers: SharedPropertyUsers[];
  propertyID: string;
  ownerID?: string;
}

const AddMemberModal = React.lazy(
  () => import("@/modules/property-listing/components/modals/AddMemberModal"),
);
const PublishPreviewModal = React.lazy(
  () =>
    import(
      "@/modules/property-listing/components/publish-preview/PublishPreviewModal"
    ),
);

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
              <Suspense fallback={null} key={`modal-${idx}-${modal.id}`}>
                <PropertyDetailModal
                  open
                  onOpenChange={onOpenChange}
                  payload={payload}
                />
              </Suspense>
            );
          }
          case "image-gallery": {
            return (
              <Suspense fallback={null} key={`modal-${idx}-${modal.id}`}>
                <ImageGallery open onOpenChange={onOpenChange} images={[]} />
              </Suspense>
            );
          }
          case "image-gallery-update": {
            return (
              <Suspense fallback={null} key={`modal-${idx}-${modal.id}`}>
                <ImageGalleryModal open onOpenChange={onOpenChange} />
              </Suspense>
            );
          }
          case "deal-structure": {
            return (
              <Suspense fallback={null} key={`modal-${idx}-${modal.id}`}>
                <DealStructureModal open onOpenChange={onOpenChange} />
              </Suspense>
            );
          }
          case "presentations": {
            return (
              <Suspense fallback={null} key={`modal-${idx}-${modal.id}`}>
                <PresentationModal open onOpenChange={onOpenChange} />
              </Suspense>
            );
          }
          case "upload-documents": {
            return (
              <Suspense fallback={null} key={`modal-${idx}-${modal.id}`}>
                <UploadDocumentsModal open onOpenChange={onOpenChange} />
              </Suspense>
            );
          }
          case "member-permission": {
            return (
              <Suspense fallback={null} key={`modal-${idx}-${modal.id}`}>
                <MemberPermissionModal
                  open
                  onOpenChange={onOpenChange}
                  propertyID={propertyID}
                  ownerID={ownerID || ""}
                />
              </Suspense>
            );
          }
          case "report-data-review": {
            return (
              <Suspense fallback={null} key={`modal-${idx}-${modal.id}`}>
                <ReportDataReviewModal open onOpenChange={onOpenChange} />
              </Suspense>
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
              <Suspense fallback={null} key={`modal-${idx}-${modal.id}`}>
                <PublishPreviewModal open onOpenChange={onOpenChange} />
              </Suspense>
            );
          }
          default:
            return null;
        }
      })}
    </>
  );
}
