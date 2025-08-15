import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import AnimatedToggle from "@/components/shared/AnimatedToggle";

export const DealTypeControl = ({
  dealTypeValue,
  creativeTypeValue = "subject_to",
}: {
  dealTypeValue: "cash" | "creative";
  creativeTypeValue: string;
}) => {
  const [dealType, setDealType] = useState<string>(dealTypeValue);
  const [creativeType, setCreativeType] = useState<string>(creativeTypeValue);

  useEffect(() => {
    if (dealType == "cash") {
      setCreativeType("subject_to");
    }
  }, [dealType]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className="w-fit rounded-lg border-emerald-400 bg-emerald-100 px-2 text-sm text-emerald-500 shadow-lg"
        >
          Cash
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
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
              onChange={setDealType}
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
          <Button variant={"secondary"}>Cancel</Button>
          <Button
            disabled={
              dealType === dealTypeValue && creativeType === creativeTypeValue
            }
          >
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
