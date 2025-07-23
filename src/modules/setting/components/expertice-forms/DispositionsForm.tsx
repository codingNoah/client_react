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
  dispositionsFormOptionsData,
  type TExpertiseSchema,
} from "@/lib/schema/experticeSchema";
import { ExperticeSideText } from "./ExperticeSideText";
interface LeadGeneratorFormProps {
  control: Control<TExpertiseSchema>;
}
export function DispositionsForm({ control }: LeadGeneratorFormProps) {
  return (
    <SettingSection>
      {/* Left-hand descriptive column */}
      <ExperticeSideText />
      <div className="flex flex-col gap-4">
        <FormField
          control={control}
          name="disposition.role"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="Select Role"
              required={true}
              options={dispositionsFormOptionsData.role.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="disposition.prop_type"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Property Type"
              required={true}
              options={dispositionsFormOptionsData.prop_type.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="disposition.buyer_type"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Buyer Types / Exit Strategies"
              required={true}
              options={dispositionsFormOptionsData.buyer_type.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="disposition.dispo_strategy"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Dispo Strategy & Skills"
              required={true}
              options={dispositionsFormOptionsData.dispo_strategy.options}
              field={field}
            />
          )}
        />

        <FormSelectField
          control={control}
          name="disposition.experience"
          label="Experience"
          required={true}
          placeholder="Select Experience (Years)"
          options={dispositionsFormOptionsData.experience.options}
        />

        <FormToggleField
          control={control}
          name="disposition.willing_to_join_venture"
          label="Willing to Joint Venture"
        />
      </div>
    </SettingSection>
  );
}
