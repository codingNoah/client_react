"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PropertyDetail } from "../PropertyDetail";

// Adjust this import to your actual slice/endpoint names
// Example assumes you have an RTK Query endpoint like: getDocuments({ propertyId })

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payload: { propertyId: string };
};

export default function PropertyDetailModal({ open, onOpenChange }: Props) {
  //   const [trigger, { data, isFetching, isError, error, refetch }] =
  //     useLazyGetDocumentsQuery();

  // Fetch when dialog opens; preferLatestArg ensures only the latest call resolves
  //   useEffect(() => {
  //     if (open) {
  //       void trigger({ propertyId: payload.propertyId }, true);
  //     }
  //   }, [open, payload.propertyId, trigger]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-[70vw]">
        <DialogHeader>
          <DialogTitle className="sr-only">Documents</DialogTitle>
        </DialogHeader>
        <PropertyDetail isModal />
      </DialogContent>
    </Dialog>
  );
}
