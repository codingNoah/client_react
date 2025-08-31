import React from "react";
import { useBuyboxWizard } from "../context/BuyboxWizardContext";

export const WizardHeader: React.FC = () => {
  const { steps, active, goTo, config } = useBuyboxWizard();
  const buyerName = config.existingBuyer?.name;
  return (
    <div className="mb-4 space-y-2">
      <h3 className="text-lg font-semibold">
        Buy Box {buyerName && `– ${buyerName}`}
      </h3>
      <ol className="flex gap-4 text-sm">
        {steps.map((s, i) => {
          const isActive = s.id === active.id;
          return (
            <li
              key={s.id}
              onClick={() => goTo(s.id)}
              className={`cursor-pointer border-b-2 pb-1 transition-colors ${
                isActive
                  ? "border-primary text-primary"
                  : "hover:border-muted border-transparent"
              }`}
            >
              {i + 1}. {s.label}
            </li>
          );
        })}
      </ol>
    </div>
  );
};
