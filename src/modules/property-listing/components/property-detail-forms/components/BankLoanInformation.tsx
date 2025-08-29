"use client";

import { useEffect, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";

import { FormInput } from "@/components/shared/FormInput";
import { FormSelect } from "@/components/shared/FormSelect";
import type { TDealStructure } from "@/modules/property-listing/lib/dealStructureType";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// Reusable option lists ----------------------------------------------------
const LOAN_TYPE_OPTIONS = [
  { value: "conventional", label: "Conventional" },
  { value: "fha", label: "FHA" },
  { value: "va", label: "VA" },
  { value: "reverse_mortgage", label: "Reverse Mortgage" },
  { value: "adjustable", label: "Adjustable" },
  { value: "heloc", label: "HELOC" },
  { value: "private", label: "Private" },
];

const ARREARS_OBLIGATION_OPTIONS = [
  { value: "seller", label: "Seller" },
  { value: "buyer", label: "Buyer" },
  { value: "wholesaler", label: "Wholesaler" },
  { value: "split", label: "Split" },
];

// Utility ------------------------------------------------------------------
const toNumber = (v: any): number =>
  typeof v === "number" && !isNaN(v) ? v : 0;

/**
 * BankLoanInformation
 * Implements all dynamic behaviors described by the user:
 * - Arrears reveal chain (arrears -> obligation -> optional split fields)
 * - Escrow Shortage toggle inside PITI block
 * - Add / remove Second & Third position loans sequentially
 * - Derived escrow (taxes + insurance) & PITI Total calculations (principal + interest + escrow)
 */
export default function BankLoanInformation() {
  const { control, setValue } = useFormContext<TDealStructure>();

  // Watches ----------------------------------------------------------------
  const arrears = useWatch({ control, name: "bankLoanInfo.arrears" });
  const arrearsObligation = useWatch({
    control,
    name: "bankLoanInfo.arrearsObligation",
  });
  const principal = useWatch({ control, name: "bankLoanInfo.piti.principal" });
  const interest = useWatch({ control, name: "bankLoanInfo.piti.interest" });
  const taxes = useWatch({ control, name: "bankLoanInfo.piti.taxes" });
  const insurance = useWatch({ control, name: "bankLoanInfo.piti.insurance" });
  const escrowManual = useWatch({ control, name: "bankLoanInfo.piti.escrow" });

  // Local UI state ----------------------------------------------------------
  const [showEscrowShortage, setShowEscrowShortage] = useState(false);
  const [showSecondPosition, setShowSecondPosition] = useState(false);
  const [showThirdPosition, setShowThirdPosition] = useState(false);
  const [escrowManuallyEdited, setEscrowManuallyEdited] = useState(false);

  // Auto-calc Escrow (taxes + insurance) unless user manually edited escrow once.
  useEffect(() => {
    if (!escrowManuallyEdited) {
      const computed = toNumber(taxes) + toNumber(insurance);
      setValue("bankLoanInfo.piti.escrow", computed || undefined, {
        shouldValidate: false,
        shouldDirty: false,
      });
    }
  }, [taxes, insurance, escrowManuallyEdited, setValue]);

  // Auto-calc PITI Total: principal + interest + escrow
  useEffect(() => {
    const esc = toNumber(escrowManual);
    const total = toNumber(principal) + toNumber(interest) + esc;
    setValue("bankLoanInfo.piti.pitiTotal", total || undefined, {
      shouldValidate: false,
      shouldDirty: false,
    });
  }, [principal, interest, escrowManual, setValue]);

  // If arrears cleared -> clear obligation + split
  useEffect(() => {
    if (!arrears) {
      setValue("bankLoanInfo.arrearsObligation", undefined, {
        shouldValidate: false,
      });
      setValue("bankLoanInfo.arrearsSplit", undefined, {
        shouldValidate: false,
      });
    }
  }, [arrears, setValue]);

  // If obligation changed off 'split' -> clear split object
  useEffect(() => {
    if (arrearsObligation !== "split") {
      setValue("bankLoanInfo.arrearsSplit", undefined, {
        shouldValidate: false,
      });
    }
  }, [arrearsObligation, setValue]);

  // Handlers ----------------------------------------------------------------
  const handleEscrowChange = () => {
    if (!escrowManuallyEdited) setEscrowManuallyEdited(true);
  };

  const removeEscrowShortage = () => {
    setShowEscrowShortage(false);
    setValue("bankLoanInfo.piti.escrowShortage", undefined, {
      shouldDirty: true,
    });
  };

  const removeSecondPosition = () => {
    setShowSecondPosition(false);
    setValue("bankLoanInfo.secondPositionLoan", undefined, {
      shouldDirty: true,
    });
    // Also remove third if it existed (since third only valid after second)
    if (showThirdPosition) removeThirdPosition();
  };
  const removeThirdPosition = () => {
    setShowThirdPosition(false);
    setValue("bankLoanInfo.thirdPositionLoan", undefined, {
      shouldDirty: true,
    });
  };

  // UI Helpers --------------------------------------------------------------
  const SectionCard = ({
    title,
    children,
    actions,
    className,
  }: {
    title: string;
    children: React.ReactNode;
    actions?: React.ReactNode;
    className?: string;
  }) => (
    <div className={cn("bg-muted/10 rounded-md border p-4", className)}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium tracking-tight sm:text-[15px]">
          {title}
        </h3>
        {actions}
      </div>
      {children}
    </div>
  );

  return (
    <div className="space-y-6 rounded-lg">
      {/* Top static grid */}
      <SectionCard title="Bank Loan Information">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
          <FormInput
            control={control}
            name="bankLoanInfo.loanBalance"
            label="Loan Balance"
            inputType="currency"
            placeholder="$"
          />
          <FormSelect
            control={control}
            name="bankLoanInfo.loanType"
            label="Loan Type"
            options={LOAN_TYPE_OPTIONS}
            placeholder="Select"
          />
          {/* Date - keep as text input for now; can swap to a DatePicker later */}
          <FormInput
            control={control}
            name="bankLoanInfo.loanMaturityDate"
            label="Loan Maturity Date"
            placeholder="MM / DD / YYYY"
            inputType="text"
          />
          <FormInput
            control={control}
            name="bankLoanInfo.loanInterestRate"
            label="Loan Interest Rate"
            inputType="percentage"
            placeholder="%"
          />
          <FormInput
            control={control}
            name="bankLoanInfo.lenderBankName"
            label="Lender Name"
            placeholder="Add Lender Name"
            inputType="text"
          />
        </div>

        {/* Arrears + Dynamic Obligation/ Split */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-6">
          <FormInput
            control={control}
            name="bankLoanInfo.arrears"
            label="Arrears"
            inputType="currency"
            placeholder="$"
          />
          {toNumber(arrears) > 0 && (
            <FormSelect
              control={control}
              name="bankLoanInfo.arrearsObligation"
              label="Arrears Obligation"
              options={ARREARS_OBLIGATION_OPTIONS}
              placeholder="Select"
              className="bg-input/20"
            />
          )}
        </div>

        {toNumber(arrears) > 0 && arrearsObligation === "split" && (
          <div className="mt-4 space-y-3 rounded-md border border-dashed p-3">
            <h4 className="text-muted-foreground text-xs font-medium tracking-wide">
              Arrears Split
            </h4>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Seller */}
              <div className="space-y-2">
                <p className="text-muted-foreground text-[11px] font-medium uppercase">
                  Seller Share
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <FormInput
                    control={control}
                    name="bankLoanInfo.arrearsSplit.sellerSharePercentage"
                    label="Percentage"
                    inputType="percentage"
                    placeholder="%"
                  />
                  <FormInput
                    control={control}
                    name="bankLoanInfo.arrearsSplit.sellerShareAmount"
                    label="Amount"
                    inputType="currency"
                    placeholder="$"
                  />
                </div>
              </div>
              {/* Buyer */}
              <div className="space-y-2">
                <p className="text-muted-foreground text-[11px] font-medium uppercase">
                  Buyer Share
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <FormInput
                    control={control}
                    name="bankLoanInfo.arrearsSplit.buyerSharePercentage"
                    label="Percentage"
                    inputType="percentage"
                    placeholder="%"
                  />
                  <FormInput
                    control={control}
                    name="bankLoanInfo.arrearsSplit.buyerShareAmount"
                    label="Amount"
                    inputType="currency"
                    placeholder="$"
                  />
                </div>
              </div>
              {/* Wholesaler */}
              <div className="space-y-2">
                <p className="text-muted-foreground text-[11px] font-medium uppercase">
                  Wholesaler Share
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <FormInput
                    control={control}
                    name="bankLoanInfo.arrearsSplit.wholesalerSharePercentage"
                    label="Percentage"
                    inputType="percentage"
                    placeholder="%"
                  />
                  <FormInput
                    control={control}
                    name="bankLoanInfo.arrearsSplit.wholesalerShareAmount"
                    label="Amount"
                    inputType="currency"
                    placeholder="$"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </SectionCard>

      {/* PITI Block Redesigned ------------------------------------------- */}
      <div className="bg-muted/20 rounded-md border p-4">
        {/* Header row with P.I.T.I. Total */}
        <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <h3 className="text-sm font-medium tracking-tight">
            Principal / Interest / Taxes / Insurance
          </h3>
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="tracking-wide">P . I . T . I . Total</span>
            <span className="text-muted-foreground">=</span>
            <div className="w-40">
              <FormInput
                control={control}
                name="bankLoanInfo.piti.pitiTotal"
                inputType="currency"
                placeholder="$"
                readOnly
                className="bg-muted/40"
              />
            </div>
          </div>
        </div>
        {/* Row 1: Principal + Interest */}
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-3">
            <FormInput
              control={control}
              name="bankLoanInfo.piti.principal"
              label="Principal"
              inputType="currency"
              placeholder="$"
            />
          </div>
          <div className="md:col-span-3">
            <FormInput
              control={control}
              name="bankLoanInfo.piti.interest"
              label="Interest Amount"
              inputType="currency"
              placeholder="$"
            />
          </div>
          <div className="md:col-span-6">
            <FormInput
              control={control}
              name="bankLoanInfo.piti.pmi"
              label="Private Mortgage Insurance"
              inputType="currency"
              placeholder="$"
            />
          </div>
        </div>
        {/* Row 2: Taxes + Insurance + Escrow with + and = */}
        <div className="mt-4 grid items-center gap-4 md:grid-cols-12">
          <div className="md:col-span-3">
            <FormInput
              control={control}
              name="bankLoanInfo.piti.taxes"
              label="Taxes"
              inputType="currency"
              placeholder="$"
            />
          </div>
          <div className="mt-6 flex items-center justify-center text-sm font-medium md:col-span-1">
            +
          </div>
          <div className="md:col-span-3">
            <FormInput
              control={control}
              name="bankLoanInfo.piti.insurance"
              label="Insurance"
              inputType="currency"
              placeholder="$"
            />
          </div>
          <div className="mt-6 flex items-center justify-center text-sm font-medium md:col-span-1">
            =
          </div>
          <div className="md:col-span-4">
            <FormInput
              control={control}
              name="bankLoanInfo.piti.escrow"
              label="Escrow"
              inputType="currency"
              placeholder="$"
              onChange={(e) => {
                handleEscrowChange();
                (e as any).persist?.();
              }}
            />
          </div>
        </div>
        {/* Row 3: Escrow Shortage optional */}
        <div className="mt-4">
          {showEscrowShortage ? (
            <div className="relative rounded-md border border-dashed p-3">
              <button
                type="button"
                onClick={removeEscrowShortage}
                className="bg-destructive/10 text-destructive hover:bg-destructive/20 absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full"
                aria-label="Remove Escrow Shortage"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <div className="grid gap-3 md:grid-cols-12">
                <div className="md:col-span-3">
                  <FormInput
                    control={control}
                    name="bankLoanInfo.piti.escrowShortage.monthlyEscrowShortage"
                    label="Monthly Escrow Shortage"
                    inputType="currency"
                    placeholder="$"
                  />
                </div>
                <div className="md:col-span-3">
                  <FormInput
                    control={control}
                    name="bankLoanInfo.piti.escrowShortage.totalEscrowShortage"
                    label="Total Escrow Shortage"
                    inputType="currency"
                    placeholder="$"
                  />
                </div>
              </div>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => setShowEscrowShortage(true)}
            >
              <Plus className="mr-1 h-4 w-4" /> Escrow Shortage?
            </Button>
          )}
        </div>
      </div>

      {/* Position Loans --------------------------------------------------- */}
      {showSecondPosition ? (
        <SectionCard
          title="Second Position Loan"
          actions={
            <button
              type="button"
              onClick={removeSecondPosition}
              className="bg-destructive/10 text-destructive hover:bg-destructive/20 inline-flex h-7 w-7 items-center justify-center rounded-full"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          }
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <FormInput
              control={control}
              name="bankLoanInfo.secondPositionLoan.loanAmount"
              label="Loan Amount"
              inputType="currency"
              placeholder="$"
            />
            <FormInput
              control={control}
              name="bankLoanInfo.secondPositionLoan.principal"
              label="Principal"
              inputType="currency"
              placeholder="$"
            />
            <FormInput
              control={control}
              name="bankLoanInfo.secondPositionLoan.interestAmount"
              label="Interest Amount"
              inputType="currency"
              placeholder="$"
            />
            <FormInput
              control={control}
              name="bankLoanInfo.secondPositionLoan.interestRate"
              label="Interest Rate"
              inputType="percentage"
              placeholder="%"
            />
          </div>
        </SectionCard>
      ) : (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => setShowSecondPosition(true)}
        >
          <Plus className="mr-1 h-4 w-4" /> Add Second Position Loan
        </Button>
      )}

      {showSecondPosition && !showThirdPosition && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => setShowThirdPosition(true)}
        >
          <Plus className="mr-1 h-4 w-4" /> Add Third Position Loan
        </Button>
      )}

      {showThirdPosition && (
        <SectionCard
          title="Third Position Loan"
          actions={
            <button
              type="button"
              onClick={removeThirdPosition}
              className="bg-destructive/10 text-destructive hover:bg-destructive/20 inline-flex h-7 w-7 items-center justify-center rounded-full"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          }
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <FormInput
              control={control}
              name="bankLoanInfo.thirdPositionLoan.loanAmount"
              label="Loan Amount"
              inputType="currency"
              placeholder="$"
            />
            <FormInput
              control={control}
              name="bankLoanInfo.thirdPositionLoan.principal"
              label="Principal"
              inputType="currency"
              placeholder="$"
            />
            <FormInput
              control={control}
              name="bankLoanInfo.thirdPositionLoan.interestAmount"
              label="Interest Amount"
              inputType="currency"
              placeholder="$"
            />
            <FormInput
              control={control}
              name="bankLoanInfo.thirdPositionLoan.interestRate"
              label="Interest Rate"
              inputType="percentage"
              placeholder="%"
            />
          </div>
        </SectionCard>
      )}
    </div>
  );
}
