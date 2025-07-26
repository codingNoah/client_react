"use client";

import { type Control } from "react-hook-form";

import { FormField } from "@/components/ui/form";

import { FormOptionGroup } from "@/modules/setting/components/FormOptionGroup"; // Import our new component
import {
  leadGeneratorFormOptionsData,
  type TExpertiseSchema,
} from "@/lib/schema/experticeSchema"; // Adjust path if needed
import { FormSelectField } from "@/modules/setting/components/FormSelectField";
import { FormToggleField } from "@/modules/setting/components/FormToggleField";
import SettingSection from "@/modules/setting/components/SettingSection";
import { ExperticeSideText } from "./ExperticeSideText";

interface LeadGeneratorFormProps {
  control: Control<TExpertiseSchema>;
}
export function LeadGeneratorForm({ control }: LeadGeneratorFormProps) {
  return (
    <SettingSection>
      <ExperticeSideText />
      <div className="flex flex-col gap-4">
        {/* All the complexity is now hidden inside FormOptionGroup */}
        <FormField
          control={control}
          name="lead_generator.strategy_type"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="Marketing Strategy"
              required
              options={leadGeneratorFormOptionsData.strategy_type.options}
              field={field}
            />
          )}
        />
        <FormField
          control={control}
          name="lead_generator.marketing_channels"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Marketing Channels"
              required
              options={leadGeneratorFormOptionsData.marketing_channels.options}
              field={field}
            />
          )}
        />
        <FormField
          control={control}
          name="lead_generator.property_type"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Property Type"
              required
              options={leadGeneratorFormOptionsData.property_type.options}
              field={field}
            />
          )}
        />
        <FormField
          control={control}
          name="lead_generator.deal_type"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Deal Type"
              required
              options={leadGeneratorFormOptionsData.deal_type.options}
              field={field}
            />
          )}
        />
        <FormField
          control={control}
          name="lead_generator.mls"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="MLS"
              required
              options={leadGeneratorFormOptionsData.mls.options}
              field={field}
            />
          )}
        />
        <FormSelectField
          control={control}
          name="lead_generator.experience"
          label="Experience"
          className="w-auto md:w-52"
          placeholder="Select Experience (Years)"
          options={leadGeneratorFormOptionsData.experience.options}
        />
        <FormToggleField
          control={control}
          name="lead_generator.willing_to_join_venture"
          label="Willing to Joint Venture"
        />
      </div>
    </SettingSection>
  );
}
