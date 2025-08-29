"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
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

interface DealStructureModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DealStructureModal({
  open,
  onOpenChange,
}: DealStructureModalProps) {
  // (Lien logic removed for now; add back when implementing Liens section)

  const form = useForm<TDealStructure>({
    resolver: zodResolver(DealStructureSchema),
    defaultValues: {
      dealType: "creative",
      creativeStructure: "subject_to",
    },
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
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <Form {...form}>
            {/** Invoke calculation hook once inside RHF context */}
            <DealStructureCalculationsActivator />
            {/* Contract Details Section */}
            <div className="flex flex-col gap-4">
              <ContractDetailsSection />
              {/* Liens Section */}
              <BankLoanInformation />
              <div className="">
                <SellerFinance />
              </div>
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
          </Form>
        </ScrollArea>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="px-6"
          >
            Cancel
          </Button>
          <Button type="submit" className="bg-blue-600 px-6 hover:bg-blue-700">
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Separate component to ensure hooks order remains stable
function DealStructureCalculationsActivator() {
  useDealStructureCalculations();
  return null;
}
