"use client";

import * as React from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { useWatch, useFormContext } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
} from "@/components/ui/form";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import type { OptionType } from "@/components/shared/MultiSelect"; // { value: string; label: string }
import { cn } from "@/lib/utils";

/**
 * Props for a dual select (min / max) range component sharing a single option list.
 * Filtering rules:
 *  - Max dropdown only shows options with numericValue > current min selection
 *  - Min dropdown only shows options with numericValue < current max selection
 * Options are provided once (ordered as caller prefers). We attempt numeric extraction from the value string.
 */
export interface FormRangeSelectProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  /** Field name for the minimum (lower bound) */
  nameMin: FieldPath<TFieldValues>;
  /** Field name for the maximum (upper bound) */
  nameMax: FieldPath<TFieldValues>;
  /** Optional overall label shown above the pair */
  label?: string;
  /** Shared option list (assumed ordered high->low or low->high; order is preserved) */
  options: OptionType[];
  /** Placeholders */
  placeholderMin?: string;
  placeholderMax?: string;
  /** Wrapper class */
  className?: string;
  /** Layout direction (default horizontal) */
  direction?: "horizontal" | "vertical";
  /** Disable both selects */
  disabled?: boolean;
  /** Allow equal min & max. Default false (enforces strictly greater for max). */
  allowEqual?: boolean;
}

// Extract numeric portion for comparison. Returns undefined if not parseable.
function toNumeric(raw?: string): number | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return undefined;
  const n = parseInt(digits, 10);
  return Number.isNaN(n) ? undefined : n;
}

export function FormRangeSelect<TFieldValues extends FieldValues>(
  props: FormRangeSelectProps<TFieldValues>,
) {
  const {
    control,
    nameMin,
    nameMax,
    label,
    options,
    placeholderMin = "Min",
    placeholderMax = "Max",
    className,
    direction = "horizontal",
    disabled,
    allowEqual = false,
  } = props;

  const { setValue } = useFormContext();
  // Watch current values to derive filtered lists
  const [minValue, maxValue] = useWatch({
    control,
    name: [nameMin, nameMax] as [
      FieldPath<TFieldValues>,
      FieldPath<TFieldValues>,
    ],
  });

  const minNum = toNumeric(minValue as unknown as string | undefined);
  const maxNum = toNumeric(maxValue as unknown as string | undefined);

  // Filtering logic (preserve original ordering)
  const filteredMinOptions = React.useMemo(() => {
    if (maxNum === undefined) return options;
    return options.filter((o) => {
      const n = toNumeric(o.value);
      if (n === undefined || maxNum === undefined) return true; // keep if can't compare
      return allowEqual ? n <= maxNum : n < maxNum;
    });
  }, [options, maxNum, allowEqual]);

  const filteredMaxOptions = React.useMemo(() => {
    if (minNum === undefined) return options;
    return options.filter((o) => {
      const n = toNumeric(o.value);
      if (n === undefined || minNum === undefined) return true;
      return allowEqual ? n >= minNum : n > minNum;
    });
  }, [options, minNum, allowEqual]);

  // Auto-correct invalid pair: if both set & constraint violated, clear the later (max if min changed, else min)
  React.useEffect(() => {
    if (minNum !== undefined && maxNum !== undefined) {
      const invalid = allowEqual ? maxNum < minNum : maxNum <= minNum;
      if (invalid) {
        // Strategy: clear max (forces user to pick a valid one again)
        setValue(nameMax, undefined as any, { shouldValidate: true });
      }
    }
  }, [minNum, maxNum, allowEqual, nameMax, setValue]);

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <FormLabel className="text-muted-foreground text-sm">{label}</FormLabel>
      )}
      <div
        className={cn(
          "flex items-center gap-2",
          direction === "vertical" && "flex-col items-stretch",
        )}
      >
        {/* Min Field */}
        <FormField
          control={control}
          name={nameMin}
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormControl>
                <Select
                  disabled={disabled}
                  onValueChange={(v) => field.onChange(v)}
                  defaultValue={field.value as any}
                  value={field.value as any}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={placeholderMin} />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {filteredMinOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <span className="text-muted-foreground text-xs select-none">to</span>
        {/* Max Field */}
        <FormField
          control={control}
          name={nameMax}
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormControl>
                <Select
                  disabled={disabled}
                  onValueChange={(v) => field.onChange(v)}
                  defaultValue={field.value as any}
                  value={field.value as any}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={placeholderMax} />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {filteredMaxOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}

// Example usage (pseudo-code):
// <FormRangeSelect
//   control={form.control}
//   nameMin="criteria.yearBuiltMin"
//   nameMax="criteria.yearBuiltMax"
//   label="Year Built"
//   options={YEAR_BUILT_OPTIONS}
// />
