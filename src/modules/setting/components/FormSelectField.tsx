import type { Control } from "react-hook-form";

// Import Shadcn and Custom Components
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils";

// --- Define the props for our new component ---

interface FormSelectFieldProps {
    control: Control<any>;
    name: string;
    label: string;
    required?: boolean;
    placeholder?: string;
    options: { label: string; value: string }[];
    className?: string;
}

export function FormSelectField({
    control,
    name,
    label,
    placeholder,
    options,
    className,
    required = false,
}: FormSelectFieldProps) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel className="">{label} {required && <span className="text-red-500">*</span>}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger className={cn("w-auto md:w-64", className)}>
                                <SelectValue placeholder={placeholder} />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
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