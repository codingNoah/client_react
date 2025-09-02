"use client";

import { useForm } from "react-hook-form";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import ContractDetailsSection from "./components/ContractDetails";
import { useDealStructureCalculations } from "./hooks/useDealStructureCalculations";
import HOASection from "./components/HOASection";
import {
  useGetPropertyDealStructureQuery,
  useUpdatePropertyDealStructureMutation,
} from "@/redux/api/property/propertyApi";
import { usePropertyData } from "../../context/usePropertyData";
import { useApiMutation } from "@/hooks/useApiMutation";
import { appToast } from "@/lib/appToast";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { DialogClose } from "@radix-ui/react-dialog";

interface DealStructureModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DealStructureModal({
  open,
  onOpenChange,
}: DealStructureModalProps) {
  // (Lien logic removed for now; add back when implementing Liens section)

  const { data } = usePropertyData();

  const {
    data: dealStructureData,
    isLoading: isLoadingDealStructure,
    isFetching: isFetchingDealStructure,
  } = useGetPropertyDealStructureQuery(data?.propertyID || "", {
    skip: !open,
  });
  // Utility date helpers removed (unused in current scope)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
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
            key={dealStructureData?.data?.id}
            data={{
              ...(dealStructureData?.data?.dealStructure || {
                dealType: "cash",
              }),
            }}
          />
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

// Separate component to ensure hooks order remains stable
function DealStructureCalculationsActivator() {
  useDealStructureCalculations();
  return null;
}

const DealStructureComponent = ({ data }: { data?: TDealStructure }) => {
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
  const [updatePropertyDealStructure] =
    useUpdatePropertyDealStructureMutation();

  const [
    executeUpdatePropertyDealStructure,
    { isLoading: updatingDealStructure },
  ] = useApiMutation(updatePropertyDealStructure, {
    onSuccess: () => {
      appToast.success("Deal structure updated successfully");
    },
    onApiError: (response) => {
      if (response) {
        appToast.error("", {
          description: response.message || "Please try again later.",
        });
      }
    },
  });

  const { data: propertyData } = usePropertyData();

  const handleUpdate = async (data: TDealStructure) => {
    await executeUpdatePropertyDealStructure({
      id: propertyData?.propertyID || "",
      data: { dealStructure: data },
    });
  };

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleUpdate)}>
          <div className="max-h-[70vh] overflow-auto">
            {/** Invoke calculation hook once inside RHF context */}
            <DealStructureCalculationsActivator />
            {/* Contract Details Section */}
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
            <div></div>
            {/* Title Company / Attorney Section */}
            {/* Action Buttons */}
          </div>
          <DialogFooter>
            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
              <DialogClose>
                <Button type="button" variant="outline" className="px-6">
                  Cancel
                </Button>
              </DialogClose>
              <LoadingButton
                isLoading={updatingDealStructure}
                loadingText="Saving..."
                type="submit"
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
