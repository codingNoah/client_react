"use client";

import { useFormContext, useWatch } from "react-hook-form";
import type { TDealStructure } from "@/modules/property-listing/lib/dealStructureType";
import { FormInput } from "@/components/shared/form_state/FormInput";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDealStructureCalcAPI } from "../hooks/useDealStructureCalculations";
import { DealTypeControl } from "../../DealTypeControl";

interface LabelWithInfoProps {
  label: string;
  withIcon?: boolean;
}
const LabelWithInfo = ({ label, withIcon }: LabelWithInfoProps) => (
  <div className="flex items-center gap-1">
    <span>{label}</span>
    {withIcon && (
      <HelpCircle className="text-muted-foreground/70 h-3.5 w-3.5" />
    )}
  </div>
);

export function ContractDetailsSection({ className }: { className?: string }) {
  const { control } = useFormContext<TDealStructure>();
  const dealType = useWatch({ control, name: "dealType" });
  const creativeType = useWatch({ control, name: "creativeStructure" });
  // Access manual override markers
  const { markContractPriceManual, markTotalEntryFeeManual } =
    useDealStructureCalcAPI();

  const isCreative = dealType === "creative"; // else cash

  if (isCreative) {
    return (
      <div className={cn("bg-muted/20 rounded-lg border p-6", className)}>
        <div className="flex items-center justify-between">
          <h3 className="mb-6 text-lg font-semibold tracking-tight">
            Contract Details
          </h3>
          <DealTypeControl
            dealTypeValue={dealType}
            creativeTypeValue={creativeType}
          />
        </div>
        {/* Row 1 */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
          <div>
            <FormInput
              control={control}
              name="contractPrice"
              label={(<LabelWithInfo label="Contract Price" withIcon />) as any}
              inputType="currency"
              placeholder="$"
              onChange={() => markContractPriceManual()}
            />
          </div>
          <FormInput
            control={control}
            name="listingPrice"
            label="Listing Price"
            inputType="currency"
            placeholder="$"
          />
          <FormInput
            control={control}
            name="buyItNowPrice"
            label="Buy it Now Price" // screenshot uses lowercase 'it'
            inputType="currency"
            placeholder="$"
          />
          <FormInput
            control={control}
            name="minOffersPrice"
            label="Minimum Offers Price"
            inputType="currency"
            placeholder="$"
          />
        </div>
        {/* Row 2 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-4">
          <FormInput
            control={control}
            name="assignmentFee"
            label="Assignment Fee"
            inputType="currency"
            placeholder="$"
          />
          <FormInput
            control={control}
            name="cashToSeller"
            label="Cash to Seller"
            inputType="currency"
            placeholder="$"
          />
          <FormInput
            control={control}
            name="agentCommission"
            label="MLS Agent Commission"
            inputType="currency"
            placeholder="$"
          />
          <FormInput
            control={control}
            name="totalEntryFee"
            label={(<LabelWithInfo label="Total Entry Fee" withIcon />) as any}
            inputType="currency"
            placeholder="$"
            onChange={() => markTotalEntryFeeManual()}
          />
        </div>
      </div>
    );
  }

  // Cash layout
  return (
    <div className={cn("bg-muted/20 rounded-lg border p-6", className)}>
      <div className="flex items-center justify-between">
        <h3 className="mb-6 text-lg font-semibold tracking-tight">
          Contract Details
        </h3>
        <DealTypeControl
          dealTypeValue={dealType as "cash" | "creative"}
          creativeTypeValue={creativeType}
        />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <FormInput
          control={control}
          name="listingPrice"
          label="Listing Price"
          inputType="currency"
          placeholder="$"
        />
        <FormInput
          control={control}
          name="buyItNowPrice"
          label="Buy It Now Price"
          inputType="currency"
          placeholder="$"
        />
        <FormInput
          control={control}
          name="minOffersPrice"
          label="Minimum Offers Price"
          inputType="currency"
          placeholder="$"
        />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        <FormInput
          control={control}
          name="wholesaleContractAmt"
          label="Wholesale Contract Amount"
          inputType="currency"
          placeholder="$"
        />
        <FormInput
          control={control}
          name="repairValue"
          label="After Repair Value"
          inputType="currency"
          placeholder="$"
        />
        <FormInput
          control={control}
          name="inspectionPeriodDays"
          label="Inspection Period (Days)"
          inputType="text"
          placeholder="0"
        />
      </div>
    </div>
  );
}

export default ContractDetailsSection;
