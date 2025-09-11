"use client";

import { useFormContext } from "react-hook-form";
import type { TDealStructure } from "@/modules/property-listing/lib/dealStructureType";
import { FormInput } from "@/components/shared/form_state/FormInput";

export function HOASection() {
  const { control } = useFormContext<TDealStructure>();

  return (
    <div className="bg-muted/20 rounded-lg border p-6">
      <h3 className="mb-6 text-lg font-semibold tracking-tight">HOA Monthly</h3>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <FormInput
          control={control}
          name="hoaAmountMonthly"
          label="HOA Amount"
          inputType="currency"
          placeholder="Auto calculated"
          readOnly
          disabled
          className="bg-muted/40 cursor-not-allowed"
        />
        <FormInput
          control={control}
          name="hoaHead"
          label="HOA Head"
          inputType="text"
          placeholder="Enter HOA Head"
        />
        <FormInput
          control={control}
          name="hoaName"
          label="HOA Name"
          inputType="text"
          placeholder="Enter HOA Name"
        />
      </div>
    </div>
  );
}

export default HOASection;
