import { useEffect, useState, useCallback } from "react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import AnimatedToggle from "@/components/shared/AnimatedToggle";
import DealStructureBadges from "@/components/shared/DealStructureBadges";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { usePropertyDealStructureContext } from "../context/PropertyDealStructureContext";
import { MoreVertical } from "lucide-react";

export const DealTypeControl = ({
  dealTypeValue,
  creativeTypeValue = "subject_to",
}: {
  dealTypeValue: "cash" | "creative";
  creativeTypeValue?: string;
}) => {
  const [dealType, setDealType] = useState<"cash" | "creative">(dealTypeValue);
  const [creativeType, setCreativeType] = useState<string>(creativeTypeValue);
  const [open, setOpen] = useState(false);
  const dealCtx = usePropertyDealStructureContext();

  // When switching from creative back to cash, reset creativeType placeholder
  useEffect(() => {
    if (dealType === "cash") setCreativeType("subject_to");
  }, [dealType]);

  // Activate lazy fetch when opening
  useEffect(() => {
    if (open && !dealCtx.activated) dealCtx.startFetching();
  }, [open, dealCtx]);

  const handleApply = useCallback(async () => {
    if (
      dealType === dealTypeValue &&
      (dealType === "cash" || creativeType === creativeTypeValue)
    )
      return;
    const prev = dealCtx.dealStructure || { dealType: dealTypeValue };
    const next = {
      ...prev,
      dealType,
      creativeStructure: dealType === "creative" ? creativeType : undefined,
    } as any;
    await dealCtx.update(next);
  }, [dealType, creativeType, dealTypeValue, creativeTypeValue, dealCtx]);

  const handleOpenChange = (next: boolean) => {
    // Keep popover open after apply per requirement; user can close manually.
    setOpen(next);
  };

  return (
    <Popover onOpenChange={handleOpenChange}>
      <PopoverTrigger>
        <DealStructureBadges
          dealType={dealTypeValue}
          showMore
          creativeStructure={
            creativeTypeValue as "subject_to" | "hybrid" | "seller_finance"
          }
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        onInteractOutside={(e) => {
          if (dealCtx.updating) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (dealCtx.updating) e.preventDefault();
        }}
        className="data-[state=open]:slide-in-from-bottom-20 data-[state=closed]:slide-out-to-bottom-20 data-[state=closed]:zoom-out-100 data-[state=open]:zoom-in-100 w-full max-w-96 duration-400"
      >
        <div className="flex flex-col gap-4">
          <div className="space-y-2">
            <div className="text-foreground text-sm font-medium">Deal type</div>
            <AnimatedToggle
              options={[
                { value: "cash", label: "Cash" },
                { value: "creative", label: "Creative" },
              ]}
              value={dealType}
              onChange={(value) => setDealType(value as "cash" | "creative")}
              className="max-w-[280px]"
            />
          </div>
          {dealType === "creative" && (
            <div className="space-y-2">
              <div className="text-foreground text-sm font-medium">
                Creative Structure
              </div>
              <AnimatedToggle
                options={[
                  { value: "subject_to", label: "Subject To" },
                  { value: "hybrid", label: "Hybrid" },
                  { value: "seller_finance", label: "Seller Finance" },
                ]}
                value={creativeType}
                onChange={setCreativeType}
                className="max-w-[520px]"
              />
            </div>
          )}
        </div>
        <div className="mt-10 flex justify-end gap-2">
          <Button variant="secondary">Cancel</Button>
          <LoadingButton
            loadingText="Saving..."
            isLoading={dealCtx.updating}
            disabled={
              dealCtx.updating ||
              (dealType === dealTypeValue &&
                (dealType === "cash" || creativeType === creativeTypeValue))
            }
            onClick={handleApply}
          >
            Save
          </LoadingButton>
        </div>
      </PopoverContent>
    </Popover>
  );
};
