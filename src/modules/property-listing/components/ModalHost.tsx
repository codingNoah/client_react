"use client";

import React, { Suspense } from "react";
import { usePageModal } from "@/modules/property-listing/context/PropertyModalContext";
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
export function ModalHost() {
  const { active, closeModal } = usePageModal();
  if (!active) return null;

  const onOpenChange = (open: boolean) => {
    if (!open) closeModal();
  };

  switch (active.id) {
    case "property-detail": {
      const payload = active.payload as { propertyId: string };
      return (
        <Suspense fallback={null}>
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
        <Suspense fallback={null}>
          <ImageGallery open onOpenChange={onOpenChange} images={[]} />
        </Suspense>
      );
    }
    case "image-gallery-update": {
      return (
        <Suspense fallback={null}>
          <ImageGalleryModal open onOpenChange={onOpenChange} />
        </Suspense>
      );
    }
    case "deal-structure": {
      return (
        <Suspense fallback={null}>
          <DealStructureModal open onOpenChange={onOpenChange} />
        </Suspense>
      );
    }
    case "upload-documents": {
      return (
        <Suspense fallback={null}>
          <UploadDocumentsModal open onOpenChange={onOpenChange} />
        </Suspense>
      );
    }
    case "member-permission": {
      return (
        <Suspense fallback={null}>
          <MemberPermissionModal open onOpenChange={onOpenChange} />
        </Suspense>
      );
    }
    case "report-data-review": {
      return (
        <Suspense fallback={null}>
          <ReportDataReviewModal open onOpenChange={onOpenChange} />
        </Suspense>
      );
    }

    case "presentations": {
      return (
        <Suspense fallback={null}>
          <PresentationModal open onOpenChange={onOpenChange} />
        </Suspense>
      );
    }
    default:
      return null;
  }
}
