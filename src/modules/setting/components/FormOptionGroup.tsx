import type { ControllerRenderProps } from "react-hook-form";

// Import Shadcn and Custom Components
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup } from "@/components/ui/radio-group";
import { StyledCheckbox } from "@/components/shared/StyledCheckbox";
import { StyledRadio } from "@/components/shared/StyledRadio";
import { cn } from "@/lib/utils";

// --- Define the props for our new component ---

interface FormOptionGroupProps {
  type: "checkbox" | "radio";
  label: string;
  options: { label: string; value: string }[];
  field: ControllerRenderProps<any, any>;
  required?: boolean;
  className?: string;
}

export function FormOptionGroup({
  type,
  label,
  options,
  field,
  className,
  required = false,
}: FormOptionGroupProps) {
  // --- NEW LOGIC FOR RADIO BUTTONS ---
  // The shadcn RadioGroup expects a single string value.
  // We find which key in our field's object value is `true`.
  const radioValue = Object.keys(field.value || {}).find(
    (key) => field.value[key],
  );

  const handleRadioChange = (newValue: string) => {
    // Create a new object for the field state.
    // Start by setting all possible options to `false`.
    const newRadioState = options.reduce(
      (acc, option) => {
        acc[option.value] = false;
        return acc;
      },
      {} as Record<string, boolean>,
    );

    // Set the newly selected option to `true`.
    newRadioState[newValue] = true;
    field.onChange(newRadioState);
  };

  return (
    <FormItem>
      <FormLabel>
        {label} {required && <span className="text-red-500">*</span>}
      </FormLabel>
      <FormControl>
        {type === "radio" ? (
          // --- RENDER RADIO GROUP with new logic ---
          <RadioGroup
            onValueChange={handleRadioChange}
            value={radioValue}
            className="flex flex-row flex-wrap gap-4 pt-2"
          >
            {options.map((option) => (
              <StyledRadio
                key={option.value}
                label={option.label}
                value={option.value}
              />
            ))}
          </RadioGroup>
        ) : (
          // --- RENDER CHECKBOX GROUP with new logic ---
          <div className={cn("flex flex-wrap gap-4", className)}>
            {options.map((option) => (
              <StyledCheckbox
                key={option.value}
                label={option.label}
                // Check if the key for this option is `true` in the field's object value.
                checked={!!field.value?.[option.value]}
                onCheckedChange={(checked) => {
                  // Update the field's object value with the new boolean state for this option.
                  field.onChange({
                    ...field.value,
                    [option.value]: checked,
                  });
                }}
              />
            ))}
          </div>
        )}
      </FormControl>
      <FormMessage />
    </FormItem>
  );
}
