import type { Control } from "react-hook-form";

// Import Shadcn and Custom Components
import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Checkbox } from "@/components/ui/checkbox"

// --- Define the props for our new component ---

interface FormToggleFieldProps {
    control: Control<any>;
    name: string;
    label: string;
}

export function FormToggleField({ control, name, label }: FormToggleFieldProps) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md ">
                    <FormControl>
                        <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                        />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                        <FormLabel>{label}</FormLabel>
                    </div>
                </FormItem>
            )}
        />
    );
}