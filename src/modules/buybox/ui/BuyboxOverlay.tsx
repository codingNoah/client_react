import React from "react";
import { useBuyboxSheet } from "../context/BuyboxSheetContext";
import { BuyboxWizardProvider } from "../context/BuyboxWizardContext";
import { BuyBoxHeader } from "./Header";
import { Button } from "@/components/ui/button";
import { useBuyboxWizard } from "../context/BuyboxWizardContext";
import { ContactStep } from "./steps/ContactStep";
import { BuyboxLocation } from "./Location";
import { CriteriaStep } from "./steps/CriteriaStep";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  useCreateBuyerBuyBoxMutation,
  useCreateUserBuyerMutation,
} from "@/redux/api/buybox/buyboxAPI";

// Sheet-based wizard portal controlled by BuyboxSheetContext
export const BuyboxOverlay: React.FC = () => {
  const { state, closeBuybox } = useBuyboxSheet();
  const open = !!state?.open;
  const buyerName = `${state?.existingBuyer?.firstName || ""} ${state?.existingBuyer?.lastName || ""}`;
  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        if (!o) closeBuybox();
      }}
    >
      {open && state && (
        <SheetContent
          side="right"
          className="bg-card flex w-full min-w-screen flex-col p-0 md:min-w-[40rem] [&>button]:hidden"
        >
          <BuyboxWizardProvider
            config={{
              mode: state.mode,
              isForSelf: state.isForSelf,
              existingBuyer: state.existingBuyer,
              preloadBuybox: state.preloadBuybox,
              onComplete: (res) => {
                console.log("Buybox submit", res);
                closeBuybox();
              },
            }}
          >
            <InnerLayout buyerName={buyerName} onClose={closeBuybox} />
          </BuyboxWizardProvider>
        </SheetContent>
      )}
    </Sheet>
  );
};

const InnerLayout: React.FC<{ buyerName?: string; onClose: () => void }> = ({
  buyerName,
  onClose,
}) => {
  const wizard = useBuyboxWizard();
  const {
    active,
    index,
    steps,
    goNext,
    goPrev,
    isLast,
    submit,
    goTo,
    form,
    config,
  } = wizard;

  const { isForSelf, existingBuyer } = config;
  const currentStepNum = index + 1;
  const completedSteps = index - 1;
  const StepComponent =
    active.id === "CONTACT"
      ? ContactStep
      : active.id === "LOCATIONS"
        ? BuyboxLocation
        : CriteriaStep;
  const [createBuyer] = useCreateUserBuyerMutation();
  const [createBuyerBuyBox] = useCreateBuyerBuyBoxMutation();

  const handleSubmit = async () => {
    if (!isLast) {
      wizard.goNext();
      return;
    }

    try {
      let buyerID = "";
      const formData = form.getValues(); // or however you access collected data
      if (!existingBuyer) {
        console.log("formData", formData);
        const buyerData = {
          ...formData.contactSection,
          phoneNumber: formData.contactSection.phoneNo,
        };
        const response = await createBuyer(buyerData).unwrap();
        buyerID = response.data?.buyerID || "";

        // const response = await createBuybox(formData).unwrap();
        console.log("Buyer created:", response);
      } else {
        buyerID = existingBuyer?.buyerID;
      }

      const buyBoxData = formData.buyboxSection;
      const locations = formData.locationSection.locations;

      const completeBuyBoxData = { ...buyBoxData, buyerID, locations };
      console.log("completeBuyBoxData created:", completeBuyBoxData);
      const response2 = await createBuyerBuyBox(completeBuyBoxData).unwrap();
      console.log("Buybox created:", response2);

      // Call the onComplete callback
      // wizard.config.onComplete?.(response);
    } catch (err) {
      console.error("Error creating buybox:", err);
    }
  };

  return (
    <form
      className="flex h-full flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        if (isLast) {
          handleSubmit();
        } else goNext();
      }}
    >
      <div className="px-6 pt-6">
        <BuyBoxHeader
          currentStep={currentStepNum}
          completedSteps={completedSteps}
          buyerName={buyerName}
          onStepClick={(s) =>
            goTo(steps[Math.min(Math.max(s - 1, 0), steps.length - 1)].id)
          }
        />
      </div>
      <div className="flex-1 overflow-auto px-6 pt-4 pb-2">
        <StepComponent />
      </div>
      <div className="flex items-center justify-between px-6 pt-2 pb-4">
        <Button
          type="button"
          onClick={goPrev}
          disabled={index === 0}
          variant="default"
        >
          Previous
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" type="button" onClick={onClose}>
            Close
          </Button>
          <Button type="submit">{isLast ? "Submit" : "Next"}</Button>
        </div>
      </div>
    </form>
  );
};
