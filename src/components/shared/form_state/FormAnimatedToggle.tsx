import { motion } from "framer-motion";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { AnimatedToggle } from "../AnimatedToggle";
interface ToggleOption {
  value: string; // ToggleGroup requires string values
  label: string;
}

interface FormAnimatedToggleProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  options: ToggleOption[];
}

export function FormAnimatedToggle<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  options,
}: FormAnimatedToggleProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        // This component smartly handles conversion between boolean (from schema)
        // and string (required by the UI component)
        const handleValueChange = (stringValue: string) => {
          if (typeof field.value === "boolean") {
            field.onChange(stringValue === "true");
          } else {
            field.onChange(stringValue);
          }
        };

        // Ensure the value passed to the UI is always a string
        const currentValue = String(field.value);

        return (
          <FormItem>
            {label && <FormLabel>{label}</FormLabel>}
            <FormControl>
              <AnimatedToggle
                options={options}
                value={currentValue}
                onChange={handleValueChange}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}
