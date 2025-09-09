import { SheetClose } from "@/components/ui/sheet";
import { Check, X } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";

/**
 * A stepper component for the "Add Buyer & Buy Box" flow.
 *
 * This component is built using standard React and Tailwind CSS, adhering to the
 * semantic color system found in shadcn/ui.
 * - The main container uses `bg-popover` as it's a temporary, layered UI.
 * - Completed/active steps use `primary` colors to denote importance and action.
 * - Incomplete steps and separators use `muted` and `border` colors to de-emphasize them.
 * - Icons are from `lucide-react` for consistency with the shadcn/ui ecosystem.
 */
export interface BuyBoxHeaderProps {
  currentStep: number; // 1-based
  onStepClick?: (step: number) => void;
  buyerName?: string; // dynamic name for step 1 label
  completedSteps?: number; // highest completed step index
}

export function BuyBoxHeader({
  currentStep,
  onStepClick,
  buyerName,
  completedSteps,
}: BuyBoxHeaderProps) {
  const step1Done = (completedSteps ?? 0) >= 1 || currentStep > 1;
  const step2Done = (completedSteps ?? 0) >= 2 || currentStep > 2;
  const nameLabel = buyerName || "Albert F."; // fallback preserves original look

  // We only want to start truncating labels AFTER the horizontal connector lines
  // have fully collapsed (or nearly) to preserve readability while space exists.
  const connector1Ref = useRef<HTMLDivElement | null>(null);
  const connector2Ref = useRef<HTMLDivElement | null>(null);
  const [compact, setCompact] = useState(false);

  useLayoutEffect(() => {
    const threshold = 24; // px width below which we consider a connector "collapsed" (allow connectors to shrink first)
    const check = () => {
      const w1 = connector1Ref.current?.offsetWidth ?? 0;
      const w2 = connector2Ref.current?.offsetWidth ?? 0;
      const shouldCompact = w1 < threshold || w2 < threshold;
      setCompact((prev) => (prev !== shouldCompact ? shouldCompact : prev));
    };
    const obs = new ResizeObserver(check);
    if (connector1Ref.current) obs.observe(connector1Ref.current);
    if (connector2Ref.current) obs.observe(connector2Ref.current);
    // Run initial
    check();
    return () => obs.disconnect();
  }, []);
  return (
    // The main container's job is to be a temporary surface on top of other content.
    // Per the guide, this role is filled by `bg-popover`.
    <div className="bg-popover text-popover-foreground border-border w-full max-w-2xl">
      {/* Header Section */}
      <div className="bg-primary/20 mb-4 flex items-center justify-between rounded-lg p-4 sm:mb-6 sm:rounded-xl sm:p-6">
        <h3 className="text-lg font-semibold sm:text-xl">
          Add Buyer & Buy Box
        </h3>
        {/* The close button is a secondary action on the popover. Its hover state uses `accent`. */}
        <SheetClose asChild>
          <button
            aria-label="Close"
            className="text-popover-foreground/60 hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring flex-shrink-0 rounded-full p-1.5 transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            <X className="h-3 w-3 sm:h-5 sm:w-5" />
          </button>
        </SheetClose>
      </div>

      {/* Stepper Steps */}
      <div className="flex w-full items-center justify-between">
        {/* --- Step 1: Completed / Active --- */}
        <button
          type="button"
          onClick={() => onStepClick?.(1)}
          className={`flex flex-none items-center text-left ${compact ? "shrink" : "shrink-0"}`}
        >
          <div className="bg-primary text-primary-foreground flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full sm:h-7 sm:w-7">
            {step1Done ? (
              <Check className="h-3 w-3 sm:h-5 sm:w-5" />
            ) : (
              <span className="text-[10px] font-semibold sm:text-xs">1</span>
            )}
          </div>
          <span
            className={
              `text-foreground ml-2 text-sm font-medium sm:text-base ` +
              (compact ? "block min-w-0 truncate" : "whitespace-nowrap")
            }
          >
            {nameLabel}
          </span>
        </button>

        {/* --- Connector 1 -> 2: Completed --- */}
        {/* This line connects a completed step, so its job is to extend the primary visual indicator. */}
        <div
          className={
            (step1Done ? "bg-primary" : "bg-primary") +
            " aria-hidden mx-2 h-0.5 shrink grow basis-0 transition-all duration-300 ease-in-out" // connectors absorb / release free space
          }
          aria-hidden="true"
          ref={connector1Ref}
        ></div>

        {/* --- Step 2: Active / Future --- */}
        <button
          type="button"
          onClick={() => onStepClick?.(2)}
          className={`flex flex-none items-center gap-2 text-left ${compact ? "shrink" : "shrink-0"}`}
        >
          <div
            className={
              (currentStep === 2 || step2Done
                ? "bg-primary text-primary-foreground"
                : "border-border text-muted-foreground border-2") +
              " flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-[10px] font-bold sm:h-7 sm:w-7 sm:text-sm"
            }
          >
            2
          </div>
          <span
            className={
              (currentStep === 2 || step2Done
                ? "text-foreground"
                : "text-muted-foreground") +
              " text-sm font-medium sm:ml-2.5 sm:text-base" +
              (compact ? "block min-w-0 truncate" : "whitespace-nowrap")
            }
          >
            Location
          </span>
        </button>

        {/* --- Connector 2 -> 3: Incomplete --- */}
        {/* This line's job is to be a simple separator for a future step, so it uses `border`. */}
        <div
          className={
            (step2Done || currentStep === 3 ? "bg-primary" : "bg-border") +
            " mx-2 h-0.5 shrink grow basis-0 transition-all duration-300 ease-in-out"
          }
          aria-hidden="true"
          ref={connector2Ref}
        ></div>

        {/* --- Step 3: Future / Active --- */}
        <button
          type="button"
          onClick={() => onStepClick?.(3)}
          className={`flex flex-none items-center text-left ${compact ? "shrink" : "shrink-0"}`}
        >
          <div
            className={
              (currentStep === 3
                ? "bg-primary text-primary-foreground"
                : "border-border text-muted-foreground border-2") +
              " flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold sm:h-7 sm:w-7 sm:text-sm"
            }
          >
            3
          </div>
          <span
            className={
              (currentStep === 3
                ? "text-foreground"
                : "text-muted-foreground") +
              " ml-2 text-sm font-medium sm:ml-2.5 sm:text-base" +
              (compact ? "block min-w-0 truncate" : "whitespace-nowrap")
            }
          >
            Buy Box
          </span>
        </button>
      </div>
    </div>
  );
}
