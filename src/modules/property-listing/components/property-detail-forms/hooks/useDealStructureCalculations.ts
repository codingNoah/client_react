import { useCallback, useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import type { TDealStructure } from "@/modules/property-listing/lib/dealStructureType";

/**
 * Centralized calculation hook for Deal Structure derived fields.
 * - contractPrice (creative only)
 * - totalEntryFee (creative only)
 * - PITI logic (principal/interest/taxes/insurance/escrow/pitiTotal manual vs auto modes)
 * - Arrears component resolution shared between formulas
 *
 * Supports manual overrides for contractPrice, totalEntryFee, escrow, pitiTotal.
 * When user edits underlying contributors after a manual override, derived values resync.
 */
// Module-level mutable ref to expose marker APIs without duplicating watchers
interface CalcAPI {
  markEscrowManual: () => void;
  markPitiTotalManual: () => void;
  markContractPriceManual: () => void;
  markTotalEntryFeeManual: () => void;
}

let calcAPIRef: CalcAPI = {
  markEscrowManual: () => {},
  markPitiTotalManual: () => {},
  markContractPriceManual: () => {},
  markTotalEntryFeeManual: () => {},
};

export function useDealStructureCalcAPI(): CalcAPI {
  return calcAPIRef;
}

export function useDealStructureCalculations() {
  const { control, setValue, getValues } = useFormContext<TDealStructure>();

  // Watch base discriminators
  const dealType = useWatch({ control, name: "dealType" });

  // Watch fields used in contractPrice/totalEntryFee
  const loanBalance = useWatch({ control, name: "bankLoanInfo.loanBalance" });
  const arrears = useWatch({ control, name: "bankLoanInfo.arrears" });
  const arrearsObligation = useWatch({
    control,
    name: "bankLoanInfo.arrearsObligation",
  });
  const buyerShareAmount = useWatch({
    control,
    name: "bankLoanInfo.arrearsSplit.buyerShareAmount",
  });
  const agentCommission = useWatch({ control, name: "agentCommission" });
  const cashToSeller = useWatch({ control, name: "cashToSeller" });
  const assignmentFee = useWatch({ control, name: "assignmentFee" });
  const sellerFinanceLoanAmount = useWatch({
    control,
    name: "sellerFinance.loanAmount",
  });

  // PITI watchers
  const principal = useWatch({ control, name: "bankLoanInfo.piti.principal" });
  const interest = useWatch({ control, name: "bankLoanInfo.piti.interest" });
  const taxes = useWatch({ control, name: "bankLoanInfo.piti.taxes" });
  const insurance = useWatch({ control, name: "bankLoanInfo.piti.insurance" });
  const escrow = useWatch({ control, name: "bankLoanInfo.piti.escrow" });
  const pitiTotal = useWatch({ control, name: "bankLoanInfo.piti.pitiTotal" });

  // Flags (refs) for manual overrides to avoid re-renders on flips
  const escrowManualRef = useRef(false);
  const pitiTotalManualRef = useRef(false);
  const contractPriceManualRef = useRef(false);
  const totalEntryFeeManualRef = useRef(false);

  // Public API (imperative) to mark manual edits from input components
  const markEscrowManual = () => {
    if (!escrowManualRef.current) {
      escrowManualRef.current = true;
      // Clear taxes & insurance per spec when escrow manually typed first time
      setValue("bankLoanInfo.piti.taxes", undefined, { shouldDirty: true });
      setValue("bankLoanInfo.piti.insurance", undefined, { shouldDirty: true });
    }
  };
  const markPitiTotalManual = () => {
    if (!pitiTotalManualRef.current) {
      pitiTotalManualRef.current = true;
      // Clear component fields so manual entry stands alone
      setValue("bankLoanInfo.piti.principal", undefined, { shouldDirty: true });
      setValue("bankLoanInfo.piti.interest", undefined, { shouldDirty: true });
      setValue("bankLoanInfo.piti.taxes", undefined, { shouldDirty: true });
      setValue("bankLoanInfo.piti.insurance", undefined, { shouldDirty: true });
      setValue("bankLoanInfo.piti.escrow", undefined, { shouldDirty: true });
      escrowManualRef.current = false; // reset escrow manual since it's cleared
    }
  };
  const markContractPriceManual = () => {
    contractPriceManualRef.current = true;
  };
  const markTotalEntryFeeManual = () => {
    totalEntryFeeManualRef.current = true;
  };

  const num = (v: any) => (typeof v === "number" && !isNaN(v) ? v : 0);
  const hasValue = (v: any) => v !== undefined && v !== null;

  // Resolve arrears component used in both formulas
  const computeArrearsComponent = useCallback(() => {
    const arr = num(arrears);
    if (arr <= 0) return 0;
    if (arrearsObligation === "buyer") return arr;
    if (arrearsObligation === "split") return num(buyerShareAmount);
    return 0; // seller or wholesaler or undefined: not included
  }, [arrears, arrearsObligation, buyerShareAmount]);

  // Contract Price auto-calc (creative only)
  useEffect(() => {
    if (dealType !== "creative") return; // Only for creative deals

    const arrearsComponent = computeArrearsComponent();
    const computed =
      num(loanBalance) +
      arrearsComponent +
      num(agentCommission) +
      num(cashToSeller) +
      num(sellerFinanceLoanAmount);

    const current = getValues("contractPrice");
    const shouldHaveValue = computed > 0;

    if (contractPriceManualRef.current) {
      if (shouldHaveValue && current !== computed) {
        setValue("contractPrice", computed, { shouldDirty: true });
      }
      return;
    }
    if (shouldHaveValue) {
      if (current !== computed) {
        setValue("contractPrice", computed, {
          shouldDirty: false,
          shouldValidate: false,
        });
      }
    } else if (hasValue(current)) {
      setValue("contractPrice", undefined, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [
    dealType,
    loanBalance,
    agentCommission,
    cashToSeller,
    sellerFinanceLoanAmount,
    computeArrearsComponent,
    getValues,
    setValue,
  ]);

  // Total Entry Fee auto-calc (creative only)
  useEffect(() => {
    if (dealType !== "creative") return;

    const arrearsComponent = computeArrearsComponent();
    const computed =
      num(assignmentFee) +
      num(cashToSeller) +
      num(agentCommission) +
      arrearsComponent;

    const current = getValues("totalEntryFee");
    const shouldHaveValue = computed > 0;

    if (totalEntryFeeManualRef.current) {
      if (shouldHaveValue && current !== computed) {
        setValue("totalEntryFee", computed, { shouldDirty: true });
      }
      return;
    }
    if (shouldHaveValue) {
      if (current !== computed) {
        setValue("totalEntryFee", computed, {
          shouldDirty: false,
          shouldValidate: false,
        });
      }
    } else if (hasValue(current)) {
      setValue("totalEntryFee", undefined, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [
    dealType,
    assignmentFee,
    cashToSeller,
    agentCommission,
    computeArrearsComponent,
    getValues,
    setValue,
  ]);

  // Escrow auto-calc: taxes + insurance (unless escrow manually edited)
  useEffect(() => {
    if (escrowManualRef.current) return;
    // Only recalc if not manual and some component present
    if (hasValue(taxes) || hasValue(insurance)) {
      const computed = num(taxes) + num(insurance);
      if (computed !== num(escrow)) {
        setValue("bankLoanInfo.piti.escrow", computed || undefined, {
          shouldDirty: true,
        });
      }
    } else if (num(escrow) !== 0) {
      // Clear escrow if no components
      setValue("bankLoanInfo.piti.escrow", undefined, { shouldDirty: true });
    }
  }, [taxes, insurance, escrow, setValue]);

  // PITI Total auto-calc: principal + interest + escrow (unless manually edited)
  useEffect(() => {
    if (pitiTotalManualRef.current) return;
    const computed = num(principal) + num(interest) + num(escrow);
    if (computed > 0) {
      if (computed !== num(pitiTotal)) {
        setValue("bankLoanInfo.piti.pitiTotal", computed, {
          shouldDirty: true,
        });
      }
    } else if (hasValue(pitiTotal)) {
      setValue("bankLoanInfo.piti.pitiTotal", undefined, { shouldDirty: true });
    }
  }, [principal, interest, escrow, pitiTotal, setValue]);

  // If any component changes after manual total entry, revert to auto mode (Option A)
  useEffect(() => {
    if (!pitiTotalManualRef.current) return;
    if (
      hasValue(principal) ||
      hasValue(interest) ||
      hasValue(taxes) ||
      hasValue(insurance) ||
      hasValue(escrow)
    ) {
      pitiTotalManualRef.current = false; // resume auto mode; next effect run will recalc
    }
  }, [principal, interest, taxes, insurance, escrow]);

  // If taxes/insurance are re-entered after manual escrow, exit manual escrow mode
  useEffect(() => {
    if (!escrowManualRef.current) return;
    if (hasValue(taxes) || hasValue(insurance)) {
      escrowManualRef.current = false; // resume auto escrow linking
    }
  }, [taxes, insurance]);

  // Update module-level ref so other components can access without re-running watchers
  calcAPIRef = {
    markEscrowManual,
    markPitiTotalManual,
    markContractPriceManual,
    markTotalEntryFeeManual,
  };

  return calcAPIRef;
}
