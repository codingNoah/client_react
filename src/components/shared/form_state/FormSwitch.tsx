"use client";

// no explicit React import needed for TSX in React 17+ with proper tsconfig jsx runtime
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export interface FormSwitchProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  description?: string;
  className?: string;
  disabled?: boolean;
  /** If provided, render label & switch inline (default true) */
  inline?: boolean;
}

export function FormSwitch<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  description,
  className,
  disabled,
  inline = true,
}: FormSwitchProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem
          className={cn(
            "space-y-0",
            inline && "flex flex-row items-center justify-between",
            className,
          )}
        >
          <div className={cn("flex flex-col", inline && "pr-2")}>
            {label && (
              <FormLabel className="text-muted-foreground text-sm text-nowrap">
                {label}
              </FormLabel>
            )}
            {description && (
              <p className="text-muted-foreground/70 text-xs leading-snug">
                {description}
              </p>
            )}
          </div>
          <FormControl>
            <Switch
              checked={!!field.value}
              onCheckedChange={field.onChange}
              disabled={disabled}
              ref={field.ref}
              className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
            />
          </FormControl>
          <FormMessage className="ml-2">
            {fieldState.error?.message}
          </FormMessage>
        </FormItem>
      )}
    />
  );
}

// Example usage:
// <FormSwitch control={form.control} name="criteria.fireDamaged" label="Fire Damaged" />
