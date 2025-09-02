"use client";

import { useFormContext } from "react-hook-form";
import type { TDealStructure } from "@/modules/property-listing/lib/dealStructureType";
import { FormInput } from "@/components/shared/form_state/FormInput";
import { FormSelect } from "@/components/shared/form_state/FormSelect";

// Options for loan duration (months or years) and amortization examples
const LOAN_DURATION_OPTIONS = [
  { value: "12", label: "12 months" },
  { value: "24", label: "24 months" },
  { value: "36", label: "36 months" },
  { value: "60", label: "5 yrs" },
  { value: "96", label: "8 yrs" },
  { value: "120", label: "10 yrs" },
  { value: "180", label: "15 yrs" },
  { value: "240", label: "20 yrs" },
  { value: "360", label: "30 yrs" },
];

const AMORTIZATION_OPTIONS = [
  { value: "60", label: "60 months" },
  { value: "96", label: "96 months" },
  { value: "120", label: "120 months" },
  { value: "180", label: "180 months" },
  { value: "240", label: "240 months" },
  { value: "360", label: "360 months" },
];

export function SellerFinance() {
  const { control } = useFormContext<TDealStructure>();

  return (
    <div className="bg-muted/20 rounded-lg border p-6">
      <h3 className="mb-6 text-lg font-semibold tracking-tight">
        Seller Finance
      </h3>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <FormInput
          control={control}
          name="sellerFinance.loanAmount"
          label="Loan Amount"
          inputType="currency"
          placeholder="$"
        />
        <FormSelect
          control={control}
          name="sellerFinance.loanDurationMonths"
          label="Loan Duration"
          options={LOAN_DURATION_OPTIONS}
          placeholder="Select"
        />
        <FormInput
          control={control}
          name="sellerFinance.monthlyPayment"
          label="Monthly Payment"
          inputType="currency"
          placeholder="$"
        />
        <FormInput
          control={control}
          name="sellerFinance.balloonAmount"
          label="Balloon Amount"
          inputType="currency"
          placeholder="$"
        />
      </div>
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-4">
        <FormInput
          control={control}
          name="sellerFinance.balloonDueDate"
          label="Balloon Due Date"
          inputType="text"
          className="min-w-[10rem]"
          type="date"
          placeholder="MM / DD / YYYY"
        />
        <FormInput
          control={control}
          name="sellerFinance.interestRate"
          label="Interest Rate"
          inputType="percentage"
          placeholder="%"
        />
        <FormSelect
          control={control}
          name="sellerFinance.amortization"
          label="Amortization"
          options={AMORTIZATION_OPTIONS}
          placeholder="Select"
        />
      </div>
      <div className="mt-8">
        <FormInput
          control={control}
          name="sellerFinance.sellerCarryTerms"
          label="Seller Carry Terms"
          inputType="text"
          placeholder="Enter terms"
          className="h-11"
        />
      </div>
    </div>
  );
}
