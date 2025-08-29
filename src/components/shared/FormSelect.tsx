"use client";

import type { Control, FieldPath, FieldValues } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OptionType } from "@/components/shared/MultiSelect"; // Reusing the same OptionType
// Reusing the same OptionType
import { cn } from "@/lib/utils";

// Define props for the FormSelect component
interface FormSelectProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  placeholder?: string;
  options: OptionType[];
  /**
   * Class to style the SelectTrigger (button) globally.
   */
  className?: string;
}

/**
 * A reusable single-select component integrated with React Hook Form.
 *
 * @template TFieldValues - The type of the form values.
 * @param {Control<TFieldValues>} control - The control object from react-hook-form.
 * @param {FieldPath<TFieldValues>} name - The name of the form field.
 * @param {string} [label] - The optional label for the form field.
 * @param {string} [placeholder] - The placeholder text for the select trigger.
 * @param {OptionType[]} options - The options for the select dropdown.
 * @returns {JSX.Element} The rendered form select component.
 */
export function FormSelect<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  options,
  className = "bg-input/20",
}: FormSelectProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && (
            <FormLabel className="text-muted-foreground text-sm text-nowrap">
              {label}
            </FormLabel>
          )}
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
              <SelectTrigger className={cn("bg-input/20 w-full", className)}>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent className="max-h-72">
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
