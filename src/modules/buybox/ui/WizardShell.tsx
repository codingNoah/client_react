import React from "react";
import {
  useBuyboxWizard,
  WizardStepIds,
  type WizardStepId,
} from "../context/BuyboxWizardContext";
import { WizardHeader } from "./WizardHeader";
import { ContactStep } from "./steps/ContactStep";
import { LocationsStep } from "./steps/LocationsStep";
import { CriteriaStep } from "./steps/CriteriaStep";

const map: Record<WizardStepId, React.FC> = {
  [WizardStepIds.CONTACT]: ContactStep,
  [WizardStepIds.LOCATIONS]: LocationsStep,
  [WizardStepIds.CRITERIA]: CriteriaStep,
};

export const WizardShell: React.FC = () => {
  const { active, goNext, goPrev, isLast, submit, index, steps } =
    useBuyboxWizard();
  const Active = map[active.id];

  const handle = async () => {
    if (isLast) await submit();
    else await goNext();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handle();
      }}
      className="flex h-full flex-col"
    >
      <WizardHeader />
      <div className="flex-1 overflow-auto pr-1">
        <Active />
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 border-t py-3">
        <span className="text-muted-foreground text-xs">
          Step {index + 1} / {steps.length}
        </span>
        <div className="flex gap-2">
          {index > 0 && (
            <button type="button" onClick={goPrev} className="btn-secondary">
              Back
            </button>
          )}
          <button type="submit" className="btn-primary">
            {isLast ? "Submit" : "Continue"}
          </button>
        </div>
      </div>
    </form>
  );
};
