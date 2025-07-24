"use client";

import { type Control } from "react-hook-form";

// --- Shadcn UI Component Imports ---
import { FormField } from "@/components/ui/form";

// --- Custom Component and Data Imports ---
import { FormOptionGroup } from "@/modules/setting/components/FormOptionGroup";
import { FormSelectField } from "@/modules/setting/components/FormSelectField";
import { FormToggleField } from "@/modules/setting/components/FormToggleField";
import SettingSection from "@/modules/setting/components/SettingSection";
import {
  lenderFormOptionsData,
  type TExpertiseSchema,
} from "@/lib/schema/experticeSchema";
import { ExperticeSideText } from "./ExperticeSideText";
interface LeadGeneratorFormProps {
  control: Control<TExpertiseSchema>;
}
export function LenderForm({ control }: LeadGeneratorFormProps) {
  return (
    <SettingSection>
      {/* Left-hand descriptive column */}
      <ExperticeSideText />
      <div className="flex flex-col gap-4">
        <FormSelectField
          control={control}
          name="lender.loan_type"
          label="Loan Type"
          required={true}
          placeholder="Select Loan Type"
          options={lenderFormOptionsData.loan_type.options}
        />

        <FormField
          control={control}
          name="lender.deal_type"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="Deal Type"
              required={true}
              options={lenderFormOptionsData.deal_type.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="lender.mls"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="MLS"
              required={true}
              options={lenderFormOptionsData.mls.options}
              field={field}
            />
          )}
        />

        <FormSelectField
          control={control}
          name="lender.experience"
          label="Experience"
          required={true}
          placeholder="Select Experience (Years)"
          options={lenderFormOptionsData.experience.options}
        />

        <FormToggleField
          control={control}
          name="lender.willing_to_join_venture"
          label="Willing to Joint Venture"
        />
      </div>
    </SettingSection>
  );
}
