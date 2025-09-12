"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import PropertyMemberPermission from "@/modules/property-listing/components/PropertyMemberPermission";
import type { SharedPropertyUsers } from "@/redux/api/property/propertyTypes";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payload?: { propertyId?: string } | null;
  propertyID: string;
  ownerID: string;
};

export default function MemberPermissionModal({
  open,
  onOpenChange,
  propertyID,
  ownerID,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-dvh min-h-[60dvh] w-full overflow-auto p-6 md:min-w-[60vw] lg:min-w-[80vw]">
        <PropertyMemberPermission
          onCancel={() => onOpenChange(false)}
          onSave={() => onOpenChange(false)}
          propertyID={propertyID}
          ownerID={ownerID}
        />
      </DialogContent>
    </Dialog>
  );
}
