"use client";

import { useEffect } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import type { TDealStructure } from "@/modules/property-listing/lib/dealStructureType";
import { FormSelect } from "@/components/shared/form_state/FormSelect";
import { FormInput } from "@/components/shared/form_state/FormInput";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

// const LIEN_TYPE_OPTIONS = [
//   "Tax",
//   "HOA",
//   "Mechanics",
//   "Utility",
//   "Solar",
//   "Child Support",
//   "HVAC",
//   "Water Softener",
//   "Hard Money",
//   "Other",
// ].map((v) => ({ value: v, label: v }));
const LIEN_TYPE_OPTIONS = [
  {
    label: "Tax",
    value: "tax",
  },
  {
    label: "HOA",
    value: "hoa",
  },
  {
    label: "Mechanics",
    value: "mechanics",
  },
  {
    label: "Utility",
    value: "utility",
  },
  {
    label: "Solar",
    value: "solar",
  },
  {
    label: "Child Support",
    value: "child_support",
  },
  {
    label: "HVAC",
    value: "hvac",
  },
  {
    label: "Water Softener",
    value: "water_softener",
  },
  {
    label: "Hard Money",
    value: "hard_money",
  },
  {
    label: "Other",
    value: "other",
  },
];

export default function Liens() {
  const { control, setValue } = useFormContext<TDealStructure>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "liens",
    keyName: "_id",
  });

  // Watch all liens to drive per-row conditional logic
  const liens = useWatch({ control, name: "liens" }) as any[] | undefined;

  // Clear customTypeName if category changed away from 'Other'
  useEffect(() => {
    liens?.forEach((lien, idx) => {
      if (lien?.customTypeName && lien?.category !== "Other") {
        setValue(`liens.${idx}.customTypeName`, undefined, {
          shouldDirty: true,
        });
      }
    });
  }, [liens, setValue]);

  return (
    <div className="bg-muted/20 rounded-lg border p-4">
      <h3 className="mb-6 text-lg font-semibold tracking-tight">Liens</h3>

      {fields.length === 0 && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-foreground mb-2 hover:bg-transparent"
          onClick={() =>
            append({
              category: "",
              loanAmount: undefined,
              monthlyPayment: undefined,
              maturityDate: undefined,
            })
          }
        >
          <Plus className="mr-1 h-4 w-4" /> Add Lien
        </Button>
      )}

      <div className="space-y-6">
        {fields.map((field, index) => {
          const row = liens?.[index];
          const category: string | undefined = row?.category;
          const showDetails = !!category; // show other fields once a lien type is selected
          const showCustomName = category === "other";
          return (
            <div key={field._id} className="space-y-3">
              <div className="flex items-end gap-4 md:grid-cols-12">
                {/* Lien Type */}
                <div
                  className={cn(
                    showDetails ? "md:col-span-1" : "md:col-span-1",
                  )}
                >
                  <FormSelect
                    control={control}
                    name={`liens.${index}.category` as const}
                    label={index === 0 ? "Lien Type" : undefined}
                    options={LIEN_TYPE_OPTIONS}
                    placeholder="Select"
                    className="min-w-40"
                  />
                </div>
                {showCustomName && (
                  <div className="md:col-span-2">
                    <FormInput
                      control={control}
                      name={`liens.${index}.customTypeName`}
                      label={index === 0 ? "Name" : undefined}
                      inputType="text"
                      placeholder="Enter name"
                    />
                  </div>
                )}
                {showDetails && (
                  <>
                    <div className="md:col-span-2">
                      <FormInput
                        control={control}
                        name={`liens.${index}.loanAmount` as const}
                        label={index === 0 ? "Amount" : undefined}
                        inputType="currency"
                        placeholder="$"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <FormInput
                        control={control}
                        name={`liens.${index}.monthlyPayment` as const}
                        label={index === 0 ? "Monthly Payment" : undefined}
                        inputType="currency"
                        placeholder="$"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <FormInput
                        control={control}
                        name={`liens.${index}.maturityDate` as const}
                        label={index === 0 ? "Maturity Date" : undefined}
                        inputType="text"
                        className="min-w-[10rem]"
                        type="date"
                        placeholder="mm / dd / yyyy"
                      />
                    </div>
                    <div className="flex items-center justify-end md:col-span-1">
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="bg-destructive/10 text-destructive hover:bg-destructive/20 inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors"
                        aria-label="Remove Lien"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
              {/* Add button shown under last row */}
              {index === fields.length - 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-foreground mt-2 hover:bg-transparent"
                  onClick={() =>
                    append({
                      category: "",
                      loanAmount: undefined,
                      monthlyPayment: undefined,
                      maturityDate: undefined,
                    })
                  }
                >
                  <Plus className="mr-1 h-4 w-4" /> Add Lien
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
