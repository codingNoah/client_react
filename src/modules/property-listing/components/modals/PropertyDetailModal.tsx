"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useEffect } from "react";
import { PropertyDetail } from "../PropertyDetail";
import { useGetPropertyCoreForEditQuery } from "@/redux/api/property/propertyApi";

// Adjust this import to your actual slice/endpoint names
// Example assumes you have an RTK Query endpoint like: getDocuments({ propertyId })

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payload: { propertyId: string };
};

export default function PropertyDetailModal({
  open,
  onOpenChange,
  payload,
}: Props) {
  //   const [trigger, { data, isFetching, isError, error, refetch }] =
  //     useLazyGetDocumentsQuery();

  // Fetch when dialog opens; preferLatestArg ensures only the latest call resolves
  //   useEffect(() => {
  //     if (open) {
  //       void trigger({ propertyId: payload.propertyId }, true);
  //     }
  //   }, [open, payload.propertyId, trigger]);
  const { data: propertyData } = useGetPropertyCoreForEditQuery(
    payload.propertyId,
  );
  const propertyDataValue = propertyData?.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-[70vw]">
        <DialogHeader>
          <DialogTitle className="sr-only">Documents</DialogTitle>
        </DialogHeader>
        {/* {isFetching && (
          <div className="space-y-2">
            <div className="bg-muted h-4 w-40 animate-pulse rounded" />
            <div className="bg-muted h-4 w-64 animate-pulse rounded" />
            <div className="bg-muted h-4 w-52 animate-pulse rounded" />
          </div>
        )}

        {isError && (
          <div className="text-sm text-red-600">
            Failed to load documents.
            <button className="ml-2 underline" onClick={() => refetch?.()}>
              Retry
            </button>
          </div>
        )}

        {!isFetching && !isError && data && (
          <div className="max-h-[60vh] overflow-auto">
            <pre className="bg-muted rounded p-2 text-xs">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
        )} */}
        <PropertyDetail isModal propertyCore={propertyDataValue || undefined} />
      </DialogContent>
    </Dialog>
  );
}
