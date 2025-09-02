import React from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterPopoverProps {
  label: string; // e.g. "Price"
  children: React.ReactNode; // popover body content
  activeBadge?: string | string[]; // summary of selection
  onClear?: () => void;
  hideClear?: boolean;
  align?: "start" | "center" | "end";
  side?: "top" | "right" | "bottom" | "left";
  className?: string; // extra classes for trigger root
  maxWidth?: string; // popover max width tailwind class
  disabled?: boolean;
  placeholder?: string; // placeholder text when inactive (default: Select)
  showArrow?: boolean; // show dropdown indicator
}

/**
 * Reusable filter chip + popover.
 * - Shows label only when inactive.
 * - Shows selected summary inside a pill (with optional clear X) when active.
 * - Accepts arbitrary popover content via children.
 */
export const FilterPopover: React.FC<FilterPopoverProps> = ({
  label,
  children,
  activeBadge,
  onClear,
  hideClear,
  align = "start",
  side = "bottom",
  className,
  maxWidth = "max-w-[420px]",
  disabled,
  placeholder = "Select",
  showArrow = true,
}) => {
  // Convert string[] summary -> comma separated or first+count pattern
  let summary: string | undefined;
  if (Array.isArray(activeBadge)) {
    if (activeBadge.length === 1) summary = activeBadge[0];
    else if (activeBadge.length === 2) summary = activeBadge.join(", ");
    else if (activeBadge.length > 2)
      summary = `${activeBadge[0]}, ${activeBadge[1]} +${activeBadge.length - 2}`;
  } else {
    summary = activeBadge;
  }

  const isActive = !!summary && summary.trim().length > 0;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={cn(
            "group focus:ring-ring inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold shadow-sm transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed",
            isActive
              ? "border-blue-500/60 bg-blue-50 text-blue-600 dark:bg-blue-500/10"
              : "text-foreground dark:bg-background bg-[#F7F8FA] hover:bg-[#eef1f5]",
            className,
          )}
        >
          <span className="flex items-center gap-1">
            <span>{label}</span>
            {showArrow && (
              <ChevronDown
                className={cn(
                  "text-muted-foreground h-4 w-4 transition-transform",
                  isActive && "text-blue-600",
                )}
              />
            )}
          </span>
          {!isActive && (
            <>
              <span className="bg-border/60 mx-1 hidden h-5 w-px shrink-0 md:block" />
              <span className="text-muted-foreground text-sm font-normal">
                {placeholder}
              </span>
            </>
          )}
          {isActive && (
            <span
              className={cn(
                "border-border/60 bg-background/90 text-foreground inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-normal",
                "group-hover:border-blue-400/60 group-hover:text-blue-700 dark:group-hover:text-blue-300",
              )}
            >
              {summary}
              {!hideClear && onClear && (
                <X
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    onClear();
                  }}
                  className="ml-1 h-3.5 w-3.5 cursor-pointer opacity-60 hover:opacity-100"
                />
              )}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align={align}
        side={side}
        className={cn(
          "data-[state=open]:zoom-in-100 data-[state=closed]:zoom-out-95 w-full space-y-4 p-5",
          maxWidth,
        )}
      >
        <div className="max-h-[70vh] overflow-y-auto pr-1">{children}</div>
      </PopoverContent>
    </Popover>
  );
};
