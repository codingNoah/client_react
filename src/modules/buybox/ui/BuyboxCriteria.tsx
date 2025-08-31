"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { Form } from "@/components/ui/form";
import { FormAnimatedToggle } from "@/components/shared/form_state/FormAnimatedToggle";
import { FormSelect } from "@/components/shared/form_state/FormSelect";
import { FormRangeInput } from "@/components/shared/form_state/FormRangeInput";
import { FormRangeSelect } from "@/components/shared/form_state/FormRangeSelect";
import { FormTagMultiSelect } from "@/components/shared/form_state/FormTagMultiSelect";
import { FormSwitch } from "@/components/shared/form_state/FormSwitch";
import { FormInput } from "@/components/shared/form_state/FormInput";
import { Button } from "@/components/ui/button";
import {
  buyboxSchema,
  type BuyboxFormValues,
  dealTypeValues,
  YEAR_OPTIONS,
  PROPERTY_TYPE_OPTIONS_LOCAL,
  REHAB_LEVEL_OPTIONS,
  EXIT_STRATEGY_OPTIONS,
  HOA_OPTIONS,
  OCCUPANCY_OPTIONS,
  BED_OPTIONS,
  BATH_OPTIONS,
} from "../lib/buyboxSchema";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

// --- Reusable Helper Components ---

// Lightweight wrapper for layout grouping (optional title)
const Section = ({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={cn("space-y-2", className)}>
    {title && (
      <Label className="text-muted-foreground text-sm font-medium">
        {title}
      </Label>
    )}
    {children}
  </div>
);

export function BuyBoxCriteria() {
  const resolver: Resolver<BuyboxFormValues> = zodResolver(buyboxSchema) as any;

  const form = useForm<BuyboxFormValues>({
    resolver,
    defaultValues: {
      dealType: "cash",
      locations: [],
      propertyType: "single-family",
      priceMin: undefined,
      priceMax: undefined,
      entryFeeMin: undefined,
      entryFeeMax: undefined,
      maxEntryFeePercent: undefined,
      cashOnCashPercent: undefined,
      yearBuiltMin: undefined,
      yearBuiltMax: undefined,
      bedsMin: undefined,
      bedsMax: undefined,
      bathsMin: undefined,
      bathsMax: undefined,
      propertySqftMin: undefined,
      propertySqftMax: undefined,
      lotSizeSqftMin: undefined,
      lotSizeSqftMax: undefined,
      rehabLevels: [],
      exitStrategies: [],
      hoa: "any",
      occupancy: "any",
      conditions: {
        fireDamaged: false,
        floodDamaged: false,
        solarPanels: false,
        swimmingPool: false,
        floodZone: false,
        foundationIssues: false,
      },
    } as BuyboxFormValues,
  });

  const dealType = form.watch("dealType");

  // Safety: ensure dealType stays in enum
  useEffect(() => {
    if (!dealTypeValues.includes(dealType)) form.setValue("dealType", "cash");
  }, [dealType, form]);

  const onSubmit = (values: BuyboxFormValues) => {
    // You can transform or dispatch here
    console.log("Buy Box Criteria Submit", values);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="grid grid-cols-2 gap-x-8 gap-y-6"
      >
        {/* Deal Type */}
        <div className="col-span-2">
          <Section title="Deal Type">
            <FormAnimatedToggle
              control={form.control}
              name="dealType"
              options={dealTypeValues.map((v) => ({
                value: v,
                label: v.charAt(0).toUpperCase() + v.slice(1),
              }))}
            />
          </Section>
        </div>
        {/* Locations */}
        <div className="col-span-2">
          <Section title="Locations">
            <div className="bg-muted flex flex-wrap gap-2 rounded-lg p-3">
              <Badge variant="secondary" className="bg-accent p-2">
                New York, NY ({dealType === "cash" ? "Cash" : "Creative"})
              </Badge>
              <Badge variant="secondary" className="bg-accent p-2">
                Houston, TX ({dealType === "cash" ? "Cash" : "Creative"})
              </Badge>
              <Badge variant="secondary" className="bg-accent p-2">
                Jacksonville, FL ( {dealType === "cash" ? "Cash" : "Creative"})
              </Badge>
            </div>
          </Section>
        </div>
        {/* Property Type */}
        <Section title="Property Type">
          <FormSelect
            control={form.control}
            name="propertyType"
            options={PROPERTY_TYPE_OPTIONS_LOCAL}
            placeholder="Select"
          />
        </Section>
        {/* Price Range */}
        <Section title="Property Price Range">
          <FormRangeInput
            control={form.control}
            nameMin="priceMin"
            nameMax="priceMax"
            variant="currency"
          />
        </Section>
        {/* Creative only fields */}
        {dealType === "creative" && (
          <>
            <Section title="Entry Fee (Excludes Closing Costs)" className="">
              <FormRangeInput
                control={form.control}
                nameMin="entryFeeMin"
                nameMax="entryFeeMax"
                variant="currency"
                allowEqual
              />
            </Section>
            <div className="flex gap-6">
              <Section title="Max Entry Fee %">
                <FormInput
                  control={form.control}
                  name="maxEntryFeePercent"
                  inputType="percentage"
                  placeholder="%"
                />
              </Section>
              <Section title="Cash on Cash %">
                <FormInput
                  control={form.control}
                  name="cashOnCashPercent"
                  inputType="percentage"
                  placeholder="%"
                />
              </Section>
            </div>
          </>
        )}
        {/* Year Built Range */}
        <Section title="Year Built">
          <FormRangeSelect
            control={form.control}
            nameMin="yearBuiltMin"
            nameMax="yearBuiltMax"
            options={YEAR_OPTIONS}
          />
        </Section>
        {/* HOA */}
        <Section title="Home Owners Association">
          <FormAnimatedToggle
            control={form.control}
            name="hoa"
            options={HOA_OPTIONS}
          />
        </Section>
        {/* Beds */}
        <Section title="Beds">
          <FormRangeSelect
            control={form.control}
            nameMin="bedsMin"
            nameMax="bedsMax"
            options={BED_OPTIONS}
            allowEqual
          />
        </Section>
        {/* Baths */}
        <Section title="Baths">
          <FormRangeSelect
            control={form.control}
            nameMin="bathsMin"
            nameMax="bathsMax"
            options={BATH_OPTIONS}
            allowEqual
          />
        </Section>
        {/* Property SqFt */}
        <Section title="Property (SqFt)">
          <FormRangeInput
            control={form.control}
            nameMin="propertySqftMin"
            nameMax="propertySqftMax"
            variant="number"
          />
        </Section>
        {/* Lot Size SqFt */}
        <Section title="Lot Size (SqFt)">
          <FormRangeInput
            control={form.control}
            nameMin="lotSizeSqftMin"
            nameMax="lotSizeSqftMax"
            variant="number"
          />
        </Section>
        {/* Rehab Level */}
        <div className="col-span-2">
          <Section title="Rehab Level">
            <FormTagMultiSelect
              control={form.control}
              name="rehabLevels"
              options={REHAB_LEVEL_OPTIONS}
              variant="toggle"
            />
          </Section>
        </div>
        {/* Exit Strategies */}
        <div className="col-span-2">
          <Section title="Exit Strategies">
            <FormTagMultiSelect
              control={form.control}
              name="exitStrategies"
              options={EXIT_STRATEGY_OPTIONS}
              variant="toggle"
            />
          </Section>
        </div>
        {/* Occupancy */}
        <div className="col-span-2">
          <Section title="Occupancy at Closing">
            <FormAnimatedToggle
              control={form.control}
              name="occupancy"
              options={OCCUPANCY_OPTIONS}
            />
          </Section>
        </div>
        {/* Switches */}
        <div className="col-span-2 pt-2">
          <Section>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <FormSwitch
                control={form.control}
                name="conditions.fireDamaged"
                label="Fire Damaged"
                inline={false}
              />
              <FormSwitch
                control={form.control}
                name="conditions.floodDamaged"
                label="Flood Damaged"
                inline={false}
              />
              <FormSwitch
                control={form.control}
                name="conditions.solarPanels"
                label="Solar Panels"
                inline={false}
              />
              <FormSwitch
                control={form.control}
                name="conditions.swimmingPool"
                label="Swimming Pool"
                inline={false}
              />
              <FormSwitch
                control={form.control}
                name="conditions.floodZone"
                label="Flood Zone"
                inline={false}
              />
              <FormSwitch
                control={form.control}
                name="conditions.foundationIssues"
                label="Foundation Issues"
                inline={false}
              />
            </div>
          </Section>
        </div>
      </form>
    </Form>
  );
}
