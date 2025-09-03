"use client";

import { useForm } from "react-hook-form";
import React, { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Dot } from "lucide-react";

import PropertyLocation from "../PropertyLocation";
import {
  DealStructureSchema,
  type TDealStructure,
} from "../../lib/dealStructureType";
import BankLoanInformation from "./components/BankLoanInformation";
import { SellerFinance } from "./components/SellerFinance";
import Liens from "./components/Liens";
import ContractDetailsSection from "./components/ContractDetails";
import { useDealStructureCalculations } from "./hooks/useDealStructureCalculations";
import HOASection from "./components/HOASection";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { usePropertyDealStructureContext } from "../../context/PropertyDealStructureContext";
// Removed DialogClose to manually control close w/ dirty confirmation
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

interface DealStructureModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DealStructureModal({
  open,
  onOpenChange,
}: DealStructureModalProps) {
  // (Lien logic removed for now; add back when implementing Liens section)

  // propertyId available via provider higher in tree if needed; no direct usage here
  const dealCtx = usePropertyDealStructureContext();
  // lazily start fetching when modal opens
  if (open && !dealCtx.activated) dealCtx.startFetching();
  // Utility date helpers removed (unused in current scope)

  const [formDirty, setFormDirty] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const attemptClose = (next: boolean) => {
    if (!next) {
      if (formDirty) {
        setShowDiscardConfirm(true);
        return;
      }
    }
    onOpenChange(next);
  };

  const interceptOutside = (e: any) => {
    if (formDirty) {
      e.preventDefault();
      setShowDiscardConfirm(true);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={attemptClose}>
        <DialogContent
          showCloseButton={false}
          onPointerDownOutside={interceptOutside}
          onInteractOutside={interceptOutside}
          onEscapeKeyDown={interceptOutside}
          className="bg-card text-card-foreground max-h-[100dvh] min-h-[100dvh] w-[100vw] max-w-4xl overflow-y-auto p-4 sm:w-[90vw] sm:p-6 md:min-h-[73vh] lg:min-w-[60vw]"
        >
          <DialogHeader className="flex flex-col gap-1">
            <div className="mb-4 flex flex-col gap-3 space-y-0 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <DialogTitle className="text-xl font-[500]">
                  Deal Structure
                </DialogTitle>
                <span className="text-muted-foreground flex items-center gap-1 text-sm">
                  <Dot className="h-4 w-4" />
                  Saved 2 Minutes Ago
                </span>
              </div>
            </div>
            <PropertyLocation />

            <DealStructureComponent
              key={JSON.stringify(dealCtx.dealStructure)}
              data={
                dealCtx.dealStructure || {
                  dealType: "cash",
                }
              }
              loading={dealCtx.loading}
              fetching={dealCtx.fetching}
              updating={dealCtx.updating}
              onUpdate={dealCtx.update}
              onDirtyChange={setFormDirty}
              onCancel={() => attemptClose(false)}
            />
          </DialogHeader>
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={showDiscardConfirm}
        onOpenChange={setShowDiscardConfirm}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes to the deal structure. Discard them?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowDiscardConfirm(false)}>
              Keep Editing
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setShowDiscardConfirm(false);
                setFormDirty(false);
                onOpenChange(false);
              }}
            >
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// Separate component to ensure hooks order remains stable
function DealStructureCalculationsActivator() {
  useDealStructureCalculations();
  return null;
}

interface DealStructureComponentProps {
  data?: TDealStructure;
  loading?: boolean;
  fetching?: boolean;
  updating?: boolean;
  onUpdate?: (data: TDealStructure) => Promise<void>;
  onDirtyChange?: (dirty: boolean) => void;
  onCancel?: () => void;
}

const DealStructureComponent = ({
  data,
  loading,
  fetching,
  updating,
  onUpdate,
  onDirtyChange,
  onCancel,
}: DealStructureComponentProps) => {
  const form = useForm<TDealStructure>({
    resolver: zodResolver(DealStructureSchema),
    defaultValues: {
      // Discriminator
      dealType: data?.dealType ?? "cash",
      creativeStructure:
        data?.dealType === "creative"
          ? (data?.creativeStructure ?? "subject_to")
          : undefined,

      // Common
      listingPrice: data?.listingPrice,
      buyItNowPrice: data?.buyItNowPrice,
      minOffersPrice: data?.minOffersPrice,

      // HOA
      hoaAmountMonthly: data?.hoaAmountMonthly,
      hoaHead: data?.hoaHead,
      hoaName: data?.hoaName,

      // Liens
      liens:
        data?.liens?.map((l) => ({
          category: l.category,
          customTypeName: l.customTypeName,
          loanAmount: l.loanAmount,
          monthlyPayment: l.monthlyPayment,
          maturityDate: l.maturityDate,
          uniqueId: l.uniqueId,
        })) ?? [],

      // Cash only
      wholesaleContractAmt: data?.wholesaleContractAmt,
      repairValue: data?.repairValue,
      inspectionPeriodDays: data?.inspectionPeriodDays,

      // Creative only
      contractPrice: data?.contractPrice,
      assignmentFee: data?.assignmentFee,
      cashToSeller: data?.cashToSeller,
      agentCommission: data?.agentCommission,
      totalEntryFee: data?.totalEntryFee,

      bankLoanInfo: data?.bankLoanInfo
        ? {
            loanBalance: data.bankLoanInfo.loanBalance,
            loanType: data.bankLoanInfo.loanType,
            loanMaturityDate: data.bankLoanInfo.loanMaturityDate,
            loanInterestRate: data.bankLoanInfo.loanInterestRate,
            arrears: data.bankLoanInfo.arrears,
            arrearsObligation: data.bankLoanInfo.arrearsObligation,
            arrearsSplit: data.bankLoanInfo.arrearsSplit
              ? {
                  sellerSharePercentage:
                    data.bankLoanInfo.arrearsSplit.sellerSharePercentage,
                  sellerShareAmount:
                    data.bankLoanInfo.arrearsSplit.sellerShareAmount,
                  buyerSharePercentage:
                    data.bankLoanInfo.arrearsSplit.buyerSharePercentage,
                  buyerShareAmount:
                    data.bankLoanInfo.arrearsSplit.buyerShareAmount,
                  wholesalerSharePercentage:
                    data.bankLoanInfo.arrearsSplit.wholesalerSharePercentage,
                  wholesalerShareAmount:
                    data.bankLoanInfo.arrearsSplit.wholesalerShareAmount,
                }
              : undefined,
            lenderBankName: data.bankLoanInfo.lenderBankName,
            piti: data.bankLoanInfo.piti
              ? {
                  principal: data.bankLoanInfo.piti.principal,
                  interest: data.bankLoanInfo.piti.interest,
                  taxes: data.bankLoanInfo.piti.taxes,
                  insurance: data.bankLoanInfo.piti.insurance,
                  escrow: data.bankLoanInfo.piti.escrow,
                  pmi: data.bankLoanInfo.piti.pmi,
                  pitiTotal: data.bankLoanInfo.piti.pitiTotal,
                  escrowShortage: data.bankLoanInfo.piti.escrowShortage
                    ? {
                        monthlyEscrowShortage:
                          data.bankLoanInfo.piti.escrowShortage
                            .monthlyEscrowShortage,
                        totalEscrowShortage:
                          data.bankLoanInfo.piti.escrowShortage
                            .totalEscrowShortage,
                      }
                    : undefined,
                }
              : undefined,
            secondPositionLoan: data.bankLoanInfo.secondPositionLoan
              ? {
                  loanAmount: data.bankLoanInfo.secondPositionLoan.loanAmount,
                  principal: data.bankLoanInfo.secondPositionLoan.principal,
                  interestAmount:
                    data.bankLoanInfo.secondPositionLoan.interestAmount,
                  interestRate:
                    data.bankLoanInfo.secondPositionLoan.interestRate,
                }
              : undefined,
            thirdPositionLoan: data.bankLoanInfo.thirdPositionLoan
              ? {
                  loanAmount: data.bankLoanInfo.thirdPositionLoan.loanAmount,
                  principal: data.bankLoanInfo.thirdPositionLoan.principal,
                  interestAmount:
                    data.bankLoanInfo.thirdPositionLoan.interestAmount,
                  interestRate:
                    data.bankLoanInfo.thirdPositionLoan.interestRate,
                }
              : undefined,
          }
        : undefined,

      sellerFinance: data?.sellerFinance
        ? {
            loanAmount: data.sellerFinance.loanAmount,
            loanDurationMonths: data.sellerFinance.loanDurationMonths,
            monthlyPayment: data.sellerFinance.monthlyPayment,
            balloonAmount: data.sellerFinance.balloonAmount,
            balloonDueDate: data.sellerFinance.balloonDueDate,
            interestRate: data.sellerFinance.interestRate,
            amortization: data.sellerFinance.amortization,
            sellerCarryTerms: data.sellerFinance.sellerCarryTerms,
          }
        : undefined,
    },
  });
  const handleUpdate = async (formData: TDealStructure) => {
    if (onUpdate) await onUpdate(formData);
    // reset to current values to clear dirty state after save
    form.reset(form.getValues());
  };

  const { isDirty } = form.formState;
  React.useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleUpdate)}>
          <div className="relative max-h-[70vh] overflow-auto">
            {fetching && !loading && (
              <div className="bg-background/40 pointer-events-none absolute inset-0 z-20 flex items-start justify-center backdrop-blur-[2px]">
                <div className="bg-card/90 ring-border mt-8 inline-flex items-center gap-3 rounded-full px-5 py-2 text-sm font-medium shadow-md ring-1">
                  <span className="relative flex h-4 w-4">
                    <span className="bg-primary/30 absolute inline-flex h-full w-full animate-ping rounded-full" />
                    <span className="border-primary relative inline-flex h-4 w-4 animate-spin rounded-full border-2 border-t-transparent" />
                  </span>
                  Syncing deal structure...
                </div>
              </div>
            )}
            {/** Invoke calculation hook once inside RHF context */}
            <DealStructureCalculationsActivator />
            {/* Contract Details Section */}
            {loading ? (
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex flex-col gap-3 rounded-md border p-4 shadow-sm"
                    >
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-9 w-full" />
                      <Skeleton className="h-9 w-5/6" />
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-3 rounded-md border p-4 shadow-sm">
                  <Skeleton className="h-4 w-48" />
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <Skeleton key={i} className="h-9 w-full" />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex flex-col gap-3 rounded-md border p-4"
                    >
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-9 w-full" />
                      <Skeleton className="h-9 w-2/3" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <ContractDetailsSection />
                {/* Liens Section */}
                {data?.dealType === "creative" &&
                  (data.creativeStructure === "subject_to" ||
                    data.creativeStructure === "hybrid") && (
                    <BankLoanInformation />
                  )}
                {data?.dealType === "creative" &&
                  (data.creativeStructure === "seller_finance" ||
                    data.creativeStructure === "hybrid") && (
                    <div className="">
                      <SellerFinance />
                    </div>
                  )}
                <div className="">
                  <Liens />
                </div>
                <div className="">
                  <HOASection />
                </div>
                {/* Seller Finance Section */}
              </div>
            )}
            <div></div>
            {/* Title Company / Attorney Section */}
            {/* Action Buttons */}
          </div>
          <DialogFooter>
            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
              <Button
                type="button"
                variant="outline"
                className="px-6"
                onClick={onCancel}
              >
                Cancel
              </Button>
              <LoadingButton
                isLoading={!!updating}
                loadingText="Saving..."
                type="submit"
                disabled={loading || fetching}
              >
                Save
              </LoadingButton>
            </div>
          </DialogFooter>
        </form>
      </Form>
    </>
  );
};
