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

  // Arrears Split watchers (percentages and amounts)
  const sellerPct = useWatch({
    control,
    name: "bankLoanInfo.arrearsSplit.sellerSharePercentage",
  });
  const buyerPct = useWatch({
    control,
    name: "bankLoanInfo.arrearsSplit.buyerSharePercentage",
  });
  const wholesalerPct = useWatch({
    control,
    name: "bankLoanInfo.arrearsSplit.wholesalerSharePercentage",
  });
  const sellerAmt = useWatch({
    control,
    name: "bankLoanInfo.arrearsSplit.sellerShareAmount",
  });
  const buyerAmt = useWatch({
    control,
    name: "bankLoanInfo.arrearsSplit.buyerShareAmount",
  });
  const wholesalerAmt = useWatch({
    control,
    name: "bankLoanInfo.arrearsSplit.wholesalerShareAmount",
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
  const round2 = (n: number) => Math.round(n * 100) / 100;
  const clamp = (n: number, min: number, max: number) =>
    Math.min(Math.max(n, min), max);

  // Track previous values to infer the last-changed field and avoid loops
  const syncingRef = useRef(false);
  const prevRef = useRef({
    arrears: 0,
    sellerPct: 0,
    buyerPct: 0,
    wholesalerPct: 0,
    sellerAmt: 0,
    buyerAmt: 0,
    wholesalerAmt: 0,
  });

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

  // Enforce arrears split constraints and bi-directional syncing
  useEffect(() => {
    if (arrearsObligation !== "split") {
      prevRef.current = {
        arrears: num(arrears),
        sellerPct: num(sellerPct),
        buyerPct: num(buyerPct),
        wholesalerPct: num(wholesalerPct),
        sellerAmt: num(sellerAmt),
        buyerAmt: num(buyerAmt),
        wholesalerAmt: num(wholesalerAmt),
      };
      return;
    }
    const total = Math.max(0, num(arrears));
    if (total === 0) {
      prevRef.current = {
        arrears: 0,
        sellerPct: 0,
        buyerPct: 0,
        wholesalerPct: 0,
        sellerAmt: 0,
        buyerAmt: 0,
        wholesalerAmt: 0,
      };
      return;
    }
    if (syncingRef.current) {
      // Reset the syncing flag and snapshot current values
      syncingRef.current = false;
      prevRef.current = {
        arrears: num(arrears),
        sellerPct: num(sellerPct),
        buyerPct: num(buyerPct),
        wholesalerPct: num(wholesalerPct),
        sellerAmt: num(sellerAmt),
        buyerAmt: num(buyerAmt),
        wholesalerAmt: num(wholesalerAmt),
      };
      return;
    }

    const prev = prevRef.current;
    const cur = {
      arrears: num(arrears),
      sellerPct: num(sellerPct),
      buyerPct: num(buyerPct),
      wholesalerPct: num(wholesalerPct),
      sellerAmt: num(sellerAmt),
      buyerAmt: num(buyerAmt),
      wholesalerAmt: num(wholesalerAmt),
    };

    type Role = "seller" | "buyer" | "wholesaler";
    const pctKey: Record<Role, keyof typeof cur> = {
      seller: "sellerPct",
      buyer: "buyerPct",
      wholesaler: "wholesalerPct",
    } as const;
    const amtKey: Record<Role, keyof typeof cur> = {
      seller: "sellerAmt",
      buyer: "buyerAmt",
      wholesaler: "wholesalerAmt",
    } as const;

    const eps = 0.0001;
    const changed: string[] = [];
    (Object.keys(cur) as (keyof typeof cur)[]).forEach((k) => {
      if (Math.abs(cur[k] - (prev as any)[k]) > eps) changed.push(k);
    });

    // Helper to set pair values safely
    const setPair = (
      role: "seller" | "buyer" | "wholesaler",
      nextAmt: number,
      nextPct: number,
    ) => {
      syncingRef.current = true;
      setValue(
        `bankLoanInfo.arrearsSplit.${role}ShareAmount` as any,
        nextAmt || undefined,
        {
          shouldDirty: true,
        },
      );
      setValue(
        `bankLoanInfo.arrearsSplit.${role}SharePercentage` as any,
        nextPct || undefined,
        { shouldDirty: true },
      );
    };

    // Compute remaining helper
    const remainingAmt = (exclude: "seller" | "buyer" | "wholesaler") => {
      const aS = cur.sellerAmt;
      const aB = cur.buyerAmt;
      const aW = cur.wholesalerAmt;
      const sumOthers =
        exclude === "seller"
          ? aB + aW
          : exclude === "buyer"
            ? aS + aW
            : aS + aB;
      return round2(Math.max(0, total - sumOthers));
    };
    const remainingPct = (exclude: "seller" | "buyer" | "wholesaler") => {
      const pS = cur.sellerPct;
      const pB = cur.buyerPct;
      const pW = cur.wholesalerPct;
      const sumOthers =
        exclude === "seller"
          ? pB + pW
          : exclude === "buyer"
            ? pS + pW
            : pS + pB;
      return Math.max(0, 100 - sumOthers);
    };

    const updateFromPct = (role: Role) => {
      const maxPct = remainingPct(role);
      let pct = clamp(cur[pctKey[role]] as number, 0, maxPct);
      // Compute tentative amount and clamp by remaining amount also
      const maxAmt = remainingAmt(role);
      let amt = round2((pct / 100) * total);
      if (amt > maxAmt) {
        amt = maxAmt;
        pct = total > 0 ? (amt / total) * 100 : 0;
      }
      setPair(role, amt, round2(pct));
    };

    const updateFromAmt = (role: Role) => {
      const maxAmt = remainingAmt(role);
      let amt = clamp(cur[amtKey[role]] as number, 0, maxAmt);
      const maxPct = remainingPct(role);
      let pct = total > 0 ? (amt / total) * 100 : 0;
      if (pct > maxPct) {
        pct = maxPct;
        amt = round2((pct / 100) * total);
      }
      setPair(role, amt, round2(pct));
    };

    // Decide which field to respond to
    const last = changed.length ? changed[changed.length - 1] : "";
    switch (last) {
      case "sellerPct":
        updateFromPct("seller");
        break;
      case "buyerPct":
        updateFromPct("buyer");
        break;
      case "wholesalerPct":
        updateFromPct("wholesaler");
        break;
      case "sellerAmt":
        updateFromAmt("seller");
        break;
      case "buyerAmt":
        updateFromAmt("buyer");
        break;
      case "wholesalerAmt":
        updateFromAmt("wholesaler");
        break;
      case "arrears": {
        // Recompute all amounts from percentages to reflect new arrears
        syncingRef.current = true;
        const roles: Role[] = ["seller", "buyer", "wholesaler"];
        roles.forEach((role) => {
          const pct = cur[pctKey[role]] as number;
          const amt = round2((pct / 100) * total);
          setValue(
            `bankLoanInfo.arrearsSplit.${role}ShareAmount` as any,
            amt || undefined,
            {
              shouldDirty: true,
            },
          );
        });
        break;
      }
      default: {
        // If no clear last change, ensure caps globally (no-ops if already valid)
        const capAndSet = (role: Role) => {
          const maxPct = remainingPct(role);
          let pct = clamp(cur[pctKey[role]] as number, 0, maxPct);
          const maxAmt = remainingAmt(role);
          let amt = clamp(cur[amtKey[role]] as number, 0, maxAmt);
          // Reconcile pair consistency with arrears
          const amtFromPct = round2((pct / 100) * total);
          // Prefer the one that changed more; if both similar, derive amt from pct
          const usePct =
            Math.abs(amt - (prev as any)[amtKey[role]]) <
            Math.abs(pct - (prev as any)[pctKey[role]]);
          if (usePct) {
            amt = Math.min(amtFromPct, maxAmt);
          } else {
            pct = total > 0 ? Math.min((amt / total) * 100, maxPct) : 0;
          }
          setPair(role, round2(amt), round2(pct));
        };
        capAndSet("seller");
        capAndSet("buyer");
        capAndSet("wholesaler");
        break;
      }
    }

    // Snapshot at end
    prevRef.current = cur;
  }, [
    arrears,
    arrearsObligation,
    sellerPct,
    buyerPct,
    wholesalerPct,
    sellerAmt,
    buyerAmt,
    wholesalerAmt,
    setValue,
  ]);

  // Update module-level ref so other components can access without re-running watchers
  calcAPIRef = {
    markEscrowManual,
    markPitiTotalManual,
    markContractPriceManual,
    markTotalEntryFeeManual,
  };

  return calcAPIRef;
}
