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
  transactionCoordinatorFormOptionsData,
  type TExpertiseSchema,
} from "@/lib/schema/experticeSchema";
import { ExperticeSideText } from "./ExperticeSideText";
interface LeadGeneratorFormProps {
  control: Control<TExpertiseSchema>;
}
export function TransactionCoordinatorForm({
  control,
}: LeadGeneratorFormProps) {
  return (
    <SettingSection>
      {/* Left-hand descriptive column */}
      <ExperticeSideText />
      <div className="flex flex-col gap-4">
        <FormField
          control={control}
          name="transaction_coordinator.work_type"
          render={({ field }) => (
            <FormOptionGroup
              type="radio"
              label="Work Type"
              required={true}
              options={transactionCoordinatorFormOptionsData.work_type.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="transaction_coordinator.structure"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Transaction Structure"
              required={true}
              options={transactionCoordinatorFormOptionsData.structure.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="transaction_coordinator.property_type"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Property Type"
              required={true}
              options={
                transactionCoordinatorFormOptionsData.property_type.options
              }
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="transaction_coordinator.loan_type"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Loan Type"
              required={true}
              options={transactionCoordinatorFormOptionsData.loan_type.options}
              field={field}
            />
          )}
        />

        <FormField
          control={control}
          name="transaction_coordinator.lien_type"
          render={({ field }) => (
            <FormOptionGroup
              type="checkbox"
              label="Lien Type"
              required={true}
              options={transactionCoordinatorFormOptionsData.lien_type.options}
              field={field}
            />
          )}
        />

        <FormSelectField
          control={control}
          name="transaction_coordinator.experience"
          label="Experience"
          required={true}
          placeholder="Select Experience (Years)"
          options={transactionCoordinatorFormOptionsData.experience.options}
        />

        <FormToggleField
          control={control}
          name="transaction_coordinator.transaction_coordinator_willing_to_join_venture"
          label="Willing to Joint Venture"
        />
      </div>
    </SettingSection>
  );
}
