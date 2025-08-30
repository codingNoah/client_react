"use client";

import React, { useState, useRef, useEffect } from "react";
import { type OnValueChange, type SourceInfo } from "react-number-format";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  FormNumericInput,
  type FormNumericInputProps,
} from "@/components/shared/form_state/FormNumericInput";

// Helper Hook: Detects clicks outside of a specified element
function useClickOutside(
  ref: React.RefObject<HTMLElement>,
  handler: () => void,
) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return;
      }
      handler();
    };
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
}

// Component Types
interface Suggestion {
  value: number;
  label: string;
}

interface NumericInputWithSuggestionsProps extends FormNumericInputProps {
  suggestions: Suggestion[];
}

// --- Main Component ---
export const NumericInputWithSuggestions = React.forwardRef<
  HTMLInputElement,
  NumericInputWithSuggestionsProps
>(({ suggestions, onValueChange, value: initialValue, ...props }, ref) => {
  const [unformattedValue, setUnformattedValue] = useState<string | undefined>(
    // Initialize with the provided value, or an empty string if null/undefined
    initialValue != null ? String(initialValue) : undefined,
  );
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useClickOutside(wrapperRef, () => {
    setDropdownOpen(false);
  });

  // --- UPDATED: Handle value changes from the input ---
  const handleValueChange: OnValueChange = (values, sourceInfo) => {
    // If the user is typing, ensure the dropdown is open
    if (sourceInfo.source === "event") {
      setDropdownOpen(true);
    }

    // NEW: If the input is cleared by the user, we'll treat its value as '0'.
    const newValue = values.value === "" ? "0" : values.value;
    setUnformattedValue(newValue);

    // Also call the original onValueChange prop if it was passed from a form library
    if (onValueChange) {
      // NEW: Ensure the parent form always receives '0' when the input is empty.
      const updatedValues =
        values.value === "" ? { ...values, value: "0", floatValue: 0 } : values;
      onValueChange(updatedValues, sourceInfo as SourceInfo);
    }
  };

  // Handle selecting a value from the suggestion dropdown
  const handleSuggestionSelect = (suggestion: Suggestion) => {
    setUnformattedValue(String(suggestion.value));
    setDropdownOpen(false);
  };

  // NEW: Decide what to pass to the input. If the logical value is "0",
  // pass an empty string to show the placeholder. Otherwise, pass the value.
  const displayValue = unformattedValue === "0" ? "" : unformattedValue;

  return (
    <div className="relative w-64" ref={wrapperRef}>
      <FormNumericInput
        ref={ref}
        // --- CORE LOGIC CHANGE ---
        value={displayValue}
        onValueChange={handleValueChange}
        // --- Standard props ---
        onFocus={() => setDropdownOpen(true)}
        thousandSeparator=","
        prefix="$"
        {...props}
      />

      {isDropdownOpen && (
        <div className="border-input absolute z-10 mt-1 w-full rounded-md border bg-white shadow-lg">
          <ul className="py-1">
            {suggestions.map((suggestion) => {
              // Check if the current logical value matches the suggestion
              const isSelected = Number(unformattedValue) === suggestion.value;
              return (
                <li
                  key={suggestion.value}
                  className={cn(
                    "relative flex cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm transition-colors outline-none select-none",
                    "focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground",
                    isSelected && "bg-accent/50",
                  )}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSuggestionSelect(suggestion);
                  }}
                >
                  {suggestion.label}
                  {isSelected && <Check className="ml-auto h-4 w-4" />}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
});

NumericInputWithSuggestions.displayName = "NumericInputWithSuggestions";
