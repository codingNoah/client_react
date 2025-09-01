"use client";

import * as React from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { useFormContext, useWatch } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
} from "@/components/ui/form";
import { FormNumericInput } from "@/components/shared/FormNumericInput";
import { cn } from "@/lib/utils";

export interface FormRangeInputProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  nameMin: FieldPath<TFieldValues>;
  nameMax: FieldPath<TFieldValues>;
  label?: string;
  /** number | currency | percentage */
  variant?: "number" | "currency" | "percentage";
  placeholderMin?: string;
  placeholderMax?: string;
  className?: string;
  disabled?: boolean;
  /** Allow equal min & max (default false) */
  allowEqual?: boolean;
  /** Auto-fix rule is enforced on blur of either input as requested */
}

export function FormRangeInput<TFieldValues extends FieldValues>({
  control,
  nameMin,
  nameMax,
  label,
  variant = "number",
  placeholderMin = "Min",
  placeholderMax = "Max",
  className,
  disabled,
  allowEqual = true,
}: FormRangeInputProps<TFieldValues>) {
  const { setValue } = useFormContext();
  const [minVal, maxVal] = useWatch({
    control,
    name: [nameMin, nameMax] as [
      FieldPath<TFieldValues>,
      FieldPath<TFieldValues>,
    ],
  });

  // Normal numbers (assume stored as number | undefined)
  const minNum = typeof minVal === "number" ? minVal : undefined;
  const maxNum = typeof maxVal === "number" ? maxVal : undefined;

  const enforceRule = React.useCallback(
    (changed: "min" | "max") => {
      const currentMin = typeof minVal === "number" ? minVal : undefined;
      const currentMax = typeof maxVal === "number" ? maxVal : undefined;
      if (currentMin == null || currentMax == null) return; // only enforce when both exist
      const violates = allowEqual
        ? currentMin > currentMax
        : currentMin >= currentMax;
      if (violates) {
        if (changed === "min") {
          // user increased min beyond max => push max up to min
          setValue(nameMax, currentMin as any, { shouldValidate: true });
        } else {
          // user decreased max below min => pull min down to max
          setValue(nameMin, currentMax as any, { shouldValidate: true });
        }
      }
    },
    [allowEqual, maxVal, minVal, nameMax, nameMin, setValue],
  );

  const numericProps = (side: "min" | "max") => {
    switch (variant) {
      case "currency":
        return {
          thousandSeparator: true,
          prefix: "$ ",
          decimalScale: 2,
          fixedDecimalScale: true,
          onBlur: () => enforceRule(side),
        } as const;
      case "percentage":
        return {
          suffix: " %",
          allowNegative: false,
          decimalScale: 2,
          onBlur: () => enforceRule(side),
        } as const;
      default:
        return {
          thousandSeparator: true,
          onBlur: () => enforceRule(side),
        } as const;
    }
  };

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <FormLabel className="text-muted-foreground text-sm">{label}</FormLabel>
      )}
      <div className="flex items-center gap-2">
        {/* Min */}
        <FormField
          control={control}
          name={nameMin}
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormControl>
                <FormNumericInput
                  disabled={disabled}
                  value={field.value as number | undefined}
                  onValueChange={(vals: { floatValue?: number }) =>
                    field.onChange(vals.floatValue ?? undefined)
                  }
                  placeholder={placeholderMin}
                  {...numericProps("min")}
                />
              </FormControl>
              <FormMessage>{fieldState.error?.message}</FormMessage>
            </FormItem>
          )}
        />
        <span className="text-muted-foreground text-xs select-none">to</span>
        {/* Max */}
        <FormField
          control={control}
          name={nameMax}
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormControl>
                <FormNumericInput
                  disabled={disabled}
                  value={field.value as number | undefined}
                  onValueChange={(vals: { floatValue?: number }) =>
                    field.onChange(vals.floatValue ?? undefined)
                  }
                  placeholder={placeholderMax}
                  {...numericProps("max")}
                />
              </FormControl>
              <FormMessage>{fieldState.error?.message}</FormMessage>
            </FormItem>
          )}
        />
      </div>
      {/* Optional inline helper when both set and order invalid (before blur correction) */}
      {minNum != null &&
        maxNum != null &&
        (allowEqual ? minNum > maxNum : minNum >= maxNum) && (
          <p className="text-destructive text-xs">
            Adjusting range: max must be {allowEqual ? "≥" : ">"} min.
          </p>
        )}
    </div>
  );
}

// Example usage:
// <FormRangeInput control={form.control} nameMin="criteria.priceMin" nameMax="criteria.priceMax" variant="currency" label="Price Range" />
