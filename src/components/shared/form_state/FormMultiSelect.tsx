"use client";

import type { Control, FieldPath, FieldValues } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { MultiSelect, type OptionType } from "@/components/shared/MultiSelect"; // Adjust path if needed

// Define props for the FormMultiSelect component
// It extends the base MultiSelect props and adds react-hook-form's Control
interface FormMultiSelectProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  options: OptionType[];
  placeholder?: string;
  collapseSelections?: boolean;
  /**
   * Class to style the MultiSelect trigger globally.
   */
  className?: string;
}

/**
 * A reusable multi-select component integrated with React Hook Form.
 *
 * @template TFieldValues - The type of the form values.
 * @param {Control<TFieldValues>} control - The control object from react-hook-form.
 * @param {FieldPath<TFieldValues>} name - The name of the form field.
 * @param {string} [label] - The optional label for the form field.
 * @param {OptionType[]} options - The options for the multi-select dropdown.
 * @param {string} [placeholder] - The placeholder text.
 * @param {boolean} [collapseSelections=false] - Whether to collapse selections into a count.
 * @returns {JSX.Element} The rendered form multi-select component.
 */
export function FormMultiSelect<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  options,
  collapseSelections,
  className = "bg-input/20",
}: FormMultiSelectProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem>
          {label && (
            <FormLabel className="text-muted-foreground text-sm">
              {label}
            </FormLabel>
          )}
          <FormControl>
            <MultiSelect
              onChange={field.onChange}
              selected={field.value || []}
              options={options}
              collapseSelections={collapseSelections}
              className={className}
            />
          </FormControl>
          <FormMessage>{fieldState.error?.message}</FormMessage>
        </FormItem>
      )}
    />
  );
}
