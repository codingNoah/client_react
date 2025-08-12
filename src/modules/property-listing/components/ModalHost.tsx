"use client";

import React, { Suspense } from "react";
import { usePageModal } from "@/modules/property-listing/context/PropertyModalContext";
import { ca } from "zod/v4/locales";

// Code-split heavy modals
const PropertyDetailModal = React.lazy(
  () =>
    import("@/modules/property-listing/components/modals/PropertyDetailModal"),
);
const ImageGalleryModal = React.lazy(
  () =>
    import("@/modules/property-listing/components/modals/ImageGalleryModal"),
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
          <ImageGalleryModal open onOpenChange={onOpenChange} />
        </Suspense>
      );
    }
    default:
      return null;
  }
}
