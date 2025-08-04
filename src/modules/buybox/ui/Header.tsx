import { SheetClose } from "@/components/ui/sheet";
import { Check, X } from "lucide-react";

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
export function BuyBoxHeader() {
  return (
    // The main container's job is to be a temporary surface on top of other content.
    // Per the guide, this role is filled by `bg-popover`.
    <div className="bg-popover text-popover-foreground border-border w-full max-w-2xl">
      {/* Header Section */}
      <div className="bg-primary/20 mb-6 flex items-center justify-between rounded-xl p-6">
        <h3 className="text-xl font-semibold">Add Buyer & Buy Box</h3>
        {/* The close button is a secondary action on the popover. Its hover state uses `accent`. */}
        <SheetClose asChild>
          <button
            aria-label="Close"
            className="text-popover-foreground/60 hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring rounded-full p-1.5 transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            <X className="h-5 w-5" />
          </button>
        </SheetClose>
      </div>

      {/* Stepper Steps */}
      <div className="flex w-full items-center">
        {/* --- Step 1: Completed --- */}
        <div className="text-primary flex items-center">
          {/* This circle's job is to show a completed primary step. */}
          <div className="bg-primary text-primary-foreground flex h-7 w-7 items-center justify-center rounded-full">
            <Check className="h-5 w-5" />
          </div>
          <span className="text-foreground ml-2.5 font-medium">Albert F.</span>
        </div>

        {/* --- Connector 1 -> 2: Completed --- */}
        {/* This line connects a completed step, so its job is to extend the primary visual indicator. */}
        <div className="bg-primary mx-4 h-0.5 flex-1"></div>

        {/* --- Step 2: Active --- */}
        <div className="flex items-center">
          {/* This circle's job is to show the current, active primary step. */}
          <div className="bg-primary text-primary-foreground flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold">
            2
          </div>
          <span className="text-foreground ml-2.5 font-medium">Location</span>
        </div>

        {/* --- Connector 2 -> 3: Incomplete --- */}
        {/* This line's job is to be a simple separator for a future step, so it uses `border`. */}
        <div className="bg-border mx-4 h-0.5 flex-1"></div>

        {/* --- Step 3: Inactive/Future --- */}
        <div className="flex items-center">
          {/* This circle represents a de-emphasized future step. Its job is to be muted. */}
          <div className="border-border text-muted-foreground flex h-7 w-7 items-center justify-center rounded-full border-2 text-sm font-bold">
            3
          </div>
          {/* The text is also de-emphasized because it's for a non-active step. */}
          <span className="text-muted-foreground ml-2.5 font-medium">
            Buy Box
          </span>
        </div>
      </div>
    </div>
  );
}
