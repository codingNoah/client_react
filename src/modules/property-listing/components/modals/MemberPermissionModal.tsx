"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import PropertyMemberPermission from "@/modules/property-listing/components/PropertyMemberPermission";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payload?: { propertyId?: string } | null;
};

export default function MemberPermissionModal({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[1100px] p-6 md:min-w-[60vw]">
        <PropertyMemberPermission
          onCancel={() => onOpenChange(false)}
          onSave={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
