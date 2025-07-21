import type { ControllerRenderProps } from "react-hook-form"

// Import Shadcn and Custom Components
import { FormControl, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { RadioGroup } from "@/components/ui/radio-group"
import { StyledCheckbox } from "@/components/shared/StyledCheckbox"
import { StyledRadio } from "@/components/shared/StyledRadio"
import { cn } from "@/lib/utils"

// --- Define the props for our new component ---

interface FormOptionGroupProps {
    // The type of input to render
    type: "checkbox" | "radio";

    // The label for the entire group
    label: string;

    // The array of options to display
    options: { label: string; value: string }[];

    // The 'field' object provided by <FormField render>
    field: ControllerRenderProps<any, any>;
    required?: boolean;

    // Optional grid layout classes
    className?: string;
}

export function FormOptionGroup({
    type,
    label,
    options,
    field,
    className, // Default grid layout for checkboxes
    required = false,
}: FormOptionGroupProps) {

    return (
        <FormItem>
            <FormLabel className="">{label} {required && <span className="text-red-500">*</span>}</FormLabel>
            <FormControl>
                {type === "radio" ? (
                    // --- RENDER RADIO GROUP ---
                    <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="flex flex-wrap flex-row gap-4 pt-2"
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
                    // --- RENDER CHECKBOX GROUP ---
                        <div className={cn("flex flex-wrap gap-4",className)}>
                        {options.map((option) => (
                            <StyledCheckbox
                                key={option.value}
                                label={option.label}
                                checked={field.value?.includes(option.value)}
                                onCheckedChange={(checked) => {
                                    const currentValue = field.value || [];
                                    return checked
                                        ? field.onChange([...currentValue, option.value])
                                        : field.onChange(
                                            currentValue.filter(
                                                (value: string) => value !== option.value
                                            )
                                        );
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