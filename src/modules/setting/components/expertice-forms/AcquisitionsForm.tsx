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
  acquisitionsFormOptionsData,
  type TExpertiseSchema,
} from "@/lib/schema/experticeSchema";
import { ExperticeSideText } from "@/modules/setting/components/expertice-forms/ExperticeSideText";
interface LeadGeneratorFormProps {
  control: Control<TExpertiseSchema>;
}
export function AcquisitionsForm({ control }: LeadGeneratorFormProps) {
  return (
    <SettingSection>
      {/* Left-hand descriptive column */}

      <ExperticeSideText />
      {/* Right-hand form column */}
      <div className="flex flex-col gap-4">
        <FormField
          control={control}
          name="acquisition.role"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="Select Role"
              required={true}
              options={acquisitionsFormOptionsData.role.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="acquisition.prop_type"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Property Type"
              required={true}
              options={acquisitionsFormOptionsData.prop_type.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="acquisition.seller_situations"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Seller Situations"
              required={true}
              options={acquisitionsFormOptionsData.seller_situations.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="acquisition.deal_type"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Deal Type"
              required={true}
              options={acquisitionsFormOptionsData.deal_type.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="acquisition.skill_set"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Skillset"
              required={true}
              options={acquisitionsFormOptionsData.skill_set.options}
              field={field}
            />
          )}
        />

        <FormSelectField
          control={control}
          name="acquisition.experience"
          label="Experience"
          required={true}
          placeholder="Select Experience (Years)"
          options={acquisitionsFormOptionsData.experience.options}
        />

        <FormToggleField
          control={control}
          name="acquisition.willing_to_join_venture"
          label="Willing to Joint Venture"
        />
      </div>
    </SettingSection>
  );
}
