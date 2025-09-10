"use client";

import * as React from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormNumericInput } from "@/components/shared/FormNumericInput";
import { cn } from "@/lib/utils";

/**
 * Define the props for the FormInput component.
 * It extends all standard HTML Input attributes.
 */
interface FormInputProps<TFieldValues extends FieldValues>
  extends React.InputHTMLAttributes<HTMLInputElement> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  inputType?: "text" | "number" | "currency" | "percentage" | "textarea";
  /**
   * Styles applied to the underlying input element (text or numeric)
   */
  className?: string;
}

/**
 * A versatile and reusable input component for react-hook-form.
 * Renders a standard input for 'text', a textarea for 'textarea',
 * and a formatted numeric input for all other types.
 */
export function FormInput<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  inputType = "text",
  type, // Destructure to prevent type conflicts
  defaultValue: _defaultValue, // Destructure (and alias) `defaultValue` to prevent passing it to FormNumericInput
  className = "bg-input/20",
  ...props
}: FormInputProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem>
          {label && (
            <FormLabel className="text-muted-foreground text-sm text-nowrap">
              {label}
            </FormLabel>
          )}
          <FormControl>
            {inputType === "text" ? (
              // --- Case 1: Standard Text Input ---
              <Input
                type={type}
                {...props}
                {...field}
                className={cn("bg-input/20 w-full", className)}
                value={field.value || ""}
              />
            ) : inputType === "textarea" ? (
              // --- Case 2: Textarea (min 2 lines by default) ---
              <Textarea
                {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
                {...field}
                rows={1}
                className={cn("bg-input/20 w-full", className)}
                value={field.value || ""}
              />
            ) : (
              // --- Case 3: All Numeric Inputs (Formatted) ---
              <FormNumericInput
                ref={field.ref}
                name={field.name}
                placeholder={props.placeholder}
                value={field.value}
                // Prevent any edits when readOnly or disabled
                isAllowed={() => !(props.readOnly || props.disabled)}
                onValueChange={(values) => {
                  if (props.readOnly || props.disabled) return;
                  field.onChange(values.floatValue ?? undefined);
                }}
                onBlur={field.onBlur}
                className={cn("bg-input/20 w-full", className)}
                // Ensure underlying input respects these states
                disabled={props.disabled}
                readOnly={props.readOnly}
                // Apply specific formatting based on the inputType prop
                {...(inputType === "number" && {
                  thousandSeparator: true,
                })}
                {...(inputType === "currency" && {
                  prefix: "$ ",
                  thousandSeparator: true,
                  decimalScale: 2,
                  fixedDecimalScale: true,
                })}
                {...(inputType === "percentage" && {
                  suffix: " %",
                  allowNegative: false,
                  decimalScale: 2,
                })}
              />
            )}
          </FormControl>
          <FormMessage>{fieldState.error?.message}</FormMessage>
        </FormItem>
      )}
    />
  );
}
