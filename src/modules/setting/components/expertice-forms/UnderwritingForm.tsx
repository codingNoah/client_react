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
  underwritingFormOptionsData,
  type TExpertiseSchema,
} from "@/lib/schema/experticeSchema";
import { ExperticeSideText } from "./ExperticeSideText";
interface LeadGeneratorFormProps {
  control: Control<TExpertiseSchema>;
}
export function UnderwritingForm({ control }: LeadGeneratorFormProps) {
  return (
    <SettingSection>
      {/* Left-hand descriptive column */}
      <ExperticeSideText />
      <div className="flex flex-col gap-4">
        <FormField
          control={control}
          name="underwriting.fam_type"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="Type"
              required={true}
              options={underwritingFormOptionsData.fam_type.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="underwriting.deal_type"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="Deal Type"
              required={true}
              options={underwritingFormOptionsData.deal_type.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="underwriting.mls"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="MLS"
              required={true}
              options={underwritingFormOptionsData.mls.options}
              field={field}
            />
          )}
        />

        <FormSelectField
          control={control}
          name="underwriting.experience"
          label="Experience"
          required={true}
          placeholder="Select Experience (Years)"
          options={underwritingFormOptionsData.experience.options}
        />

        <FormToggleField
          control={control}
          name="underwriting.willing_to_join_venture"
          label="Willing to Joint Venture"
        />
      </div>
    </SettingSection>
  );
}
