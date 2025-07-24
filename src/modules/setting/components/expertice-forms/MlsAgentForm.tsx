"use client";

import { type Control } from "react-hook-form";

// --- Shadcn UI Component Imports ---
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// --- Custom Component and Data Imports ---
import { FormOptionGroup } from "@/modules/setting/components/FormOptionGroup";
import { FormSelectField } from "@/modules/setting/components/FormSelectField";
import { FormToggleField } from "@/modules/setting/components/FormToggleField";
import SettingSection from "@/modules/setting/components/SettingSection";
import {
  mlsAgentFormOptionsData,
  type TExpertiseSchema,
} from "@/lib/schema/experticeSchema";
import { EnhancedInput } from "@/components/shared/EnhancedInput";
import { IdCard } from "lucide-react";
import { ExperticeSideText } from "./ExperticeSideText";
interface LeadGeneratorFormProps {
  control: Control<TExpertiseSchema>;
}
export function MlsAgentForm({ control }: LeadGeneratorFormProps) {
  return (
    <SettingSection>
      {/* Left-hand descriptive column */}
      <ExperticeSideText />
      <div className="flex flex-col gap-4">
        <FormField
          control={control}
          name="mls_agent.license"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Agent License(s)</FormLabel>
              <FormControl>
                <EnhancedInput
                  placeholder="Enter license number"
                  {...field}
                  showLeftSeparator
                  leftElement={<IdCard />}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="mls_agent.land_type"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="Land Type"
              required={true}
              options={mlsAgentFormOptionsData.land_type.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="mls_agent.deal_type"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="Deal Type"
              required={true}
              options={mlsAgentFormOptionsData.deal_type.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="mls_agent.mls"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="MLS"
              required={true}
              options={mlsAgentFormOptionsData.mls.options}
              field={field}
            />
          )}
        />

        <FormSelectField
          control={control}
          name="mls_agent.experience"
          label="Experience"
          required={true}
          placeholder="Select Experience (Years)"
          options={mlsAgentFormOptionsData.experience.options}
        />

        <FormToggleField
          control={control}
          name="mls_agent.willing_to_join_venture"
          label="Willing to Joint Venture"
        />
      </div>
    </SettingSection>
  );
}
