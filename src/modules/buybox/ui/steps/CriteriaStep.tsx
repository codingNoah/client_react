import React from "react";
import { useFormContext } from "react-hook-form";
import { FormAnimatedToggle } from "@/components/shared/form_state/FormAnimatedToggle";
import { FormSelect } from "@/components/shared/form_state/FormSelect";
import { FormRangeInput } from "@/components/shared/form_state/FormRangeInput";
import { FormRangeSelect } from "@/components/shared/form_state/FormRangeSelect";
import { FormTagMultiSelect } from "@/components/shared/form_state/FormTagMultiSelect";
import { FormSwitch } from "@/components/shared/form_state/FormSwitch";
import { FormInput } from "@/components/shared/form_state/FormInput";
import {
  dealTypeValues,
  YEAR_OPTIONS,
  PROPERTY_TYPE_OPTIONS_LOCAL,
  REHAB_LEVEL_OPTIONS,
  EXIT_STRATEGY_OPTIONS,
  HOA_OPTIONS,
  OCCUPANCY_OPTIONS,
  BED_OPTIONS,
  BATH_OPTIONS,
} from "../../lib/buyboxSchema";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { MergedFormData } from "../../context/buyboxWizardSchemas";
import { Badge } from "@/components/ui/badge";

const Section: React.FC<{
  title?: string;
  children: React.ReactNode;
  className?: string;
}> = ({ title, children, className }) => (
  <div className={cn("space-y-2", className)}>
    {title && (
      <Label className="text-muted-foreground text-sm font-medium">
        {title}
      </Label>
    )}
    {children}
  </div>
);

export const CriteriaStep: React.FC = () => {
  const { control, watch } = useFormContext<MergedFormData>();
  const dealType = watch("buyboxSection.dealType");
  const formLocations = watch("locationSection.locations") || [];

  return (
    <div className="grid grid-cols-2 gap-x-8 gap-y-6">
      <div className="col-span-2">
        <Section title="Deal Type">
          <FormAnimatedToggle
            control={control}
            name="buyboxSection.dealType"
            options={dealTypeValues.map((v) => ({
              value: v,
              label: v.charAt(0).toUpperCase() + v.slice(1),
            }))}
          />
        </Section>
      </div>
      <div className="col-span-2">
        <Section title="Locations">
          <div className="bg-muted flex flex-wrap gap-2 rounded-lg p-3">
            {formLocations.map((location) => (
              <Badge
                key={location}
                variant="secondary"
                className="bg-accent p-2"
              >
                {location} ({dealType === "cash" ? "Cash" : "Creative"})
              </Badge>
            ))}
          </div>
        </Section>
      </div>
      <Section title="Property Type">
        <FormSelect
          control={control}
          name="buyboxSection.propertyType"
          options={PROPERTY_TYPE_OPTIONS_LOCAL}
          placeholder="Select"
        />
      </Section>
      <Section title="Property Price Range">
        <FormRangeInput
          control={control}
          nameMin="buyboxSection.priceMin"
          nameMax="buyboxSection.priceMax"
          variant="currency"
        />
      </Section>
      {dealType === "creative" && (
        <>
          <Section title="Entry Fee (Excludes Closing Costs)">
            <FormRangeInput
              control={control}
              nameMin="buyboxSection.entryFeeMin"
              nameMax="buyboxSection.entryFeeMax"
              variant="currency"
              allowEqual
            />
          </Section>
          <div className="flex gap-6">
            <Section title="Max Entry Fee %">
              <FormInput
                control={control}
                name="buyboxSection.maxEntryFeePercent"
                inputType="percentage"
                placeholder="%"
              />
            </Section>
            <Section title="Cash on Cash %">
              <FormInput
                control={control}
                name="buyboxSection.cashOnCashPercent"
                inputType="percentage"
                placeholder="%"
              />
            </Section>
          </div>
        </>
      )}
      <Section title="Year Built">
        <FormRangeSelect
          control={control}
          nameMin="buyboxSection.yearBuiltMin"
          nameMax="buyboxSection.yearBuiltMax"
          options={YEAR_OPTIONS}
        />
      </Section>
      <Section title="Home Owners Association">
        <FormAnimatedToggle
          control={control}
          name="buyboxSection.hoa"
          options={HOA_OPTIONS}
        />
      </Section>
      <Section title="Beds">
        <FormRangeSelect
          control={control}
          nameMin="buyboxSection.bedsMin"
          nameMax="buyboxSection.bedsMax"
          options={BED_OPTIONS}
          allowEqual
        />
      </Section>
      <Section title="Baths">
        <FormRangeSelect
          control={control}
          nameMin="buyboxSection.bathsMin"
          nameMax="buyboxSection.bathsMax"
          options={BATH_OPTIONS}
          allowEqual
        />
      </Section>
      <Section title="Property (SqFt)">
        <FormRangeInput
          control={control}
          nameMin="buyboxSection.propertySqftMin"
          nameMax="buyboxSection.propertySqftMax"
          variant="number"
        />
      </Section>
      <Section title="Lot Size (SqFt)">
        <FormRangeInput
          control={control}
          nameMin="buyboxSection.lotSizeSqftMin"
          nameMax="buyboxSection.lotSizeSqftMax"
          variant="number"
        />
      </Section>
      <div className="col-span-2">
        <Section title="Rehab Level">
          <FormTagMultiSelect
            control={control}
            name="buyboxSection.rehabLevels"
            options={REHAB_LEVEL_OPTIONS}
            variant="toggle"
          />
        </Section>
      </div>
      <div className="col-span-2">
        <Section title="Exit Strategies">
          <FormTagMultiSelect
            control={control}
            name="buyboxSection.exitStrategies"
            options={EXIT_STRATEGY_OPTIONS}
            variant="toggle"
          />
        </Section>
      </div>
      <div className="col-span-2">
        <Section title="Occupancy at Closing">
          <FormAnimatedToggle
            control={control}
            name="buyboxSection.occupancy"
            options={OCCUPANCY_OPTIONS}
          />
        </Section>
      </div>
      <div className="col-span-2 pt-2">
        <Section>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <FormSwitch
              control={control}
              name="buyboxSection.conditions.fireDamaged"
              label="Fire Damaged"
              inline={false}
            />
            <FormSwitch
              control={control}
              name="buyboxSection.conditions.floodDamaged"
              label="Flood Damaged"
              inline={false}
            />
            <FormSwitch
              control={control}
              name="buyboxSection.conditions.solarPanels"
              label="Solar Panels"
              inline={false}
            />
            <FormSwitch
              control={control}
              name="buyboxSection.conditions.swimmingPool"
              label="Swimming Pool"
              inline={false}
            />
            <FormSwitch
              control={control}
              name="buyboxSection.conditions.floodZone"
              label="Flood Zone"
              inline={false}
            />
            <FormSwitch
              control={control}
              name="buyboxSection.conditions.foundationIssues"
              label="Foundation Issues"
              inline={false}
            />
          </div>
        </Section>
      </div>
    </div>
  );
};
