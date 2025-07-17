/* eslint-disable react-refresh/only-export-components */
// In your actual project, you would import your Badge component like this:
import { Badge } from "@/components/ui/badge";
import { cn } from '@/lib/utils';

import * as React from "react";
import {  ChevronsUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";

import { Checkbox } from "@/components/ui/checkbox";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

//=================================================================
//  UTILITY FUNCTION
//=================================================================

// Define a type for valid expertise keys for better type-safety
type ExpertiseKey =
    | "mls_agent"
    | "acquisition"
    | "builder"
    | "disposition"
    | "lead_generator"
    | "lender"
    | "property_manager"
    | "transaction_coordinator"
    | "underwriting"
    | "buyer"
    | "integrator";

// A map containing the display names for each expertise
const EXPERTISE_DATA: Record<ExpertiseKey, { singular: string; plural: string }> = {
    "mls_agent": { singular: "MLS Agent", plural: "MLS Agents" },
    "acquisition": { singular: "Acquisitions", plural: "Acquisitions" },
    "disposition": { singular: "Dispositions", plural: "Dispositions" },
    "lender": { singular: "Lender", plural: "Lenders" },
    "builder": { singular: "Builder", plural: "Builders" },
    "lead_generator": { singular: "Lead Generator", plural: "Lead Generators" },
    "property_manager": { singular: "Property Manager", plural: "Property Managers" },
    "transaction_coordinator": { singular: "Transaction Coordinator", plural: "Transaction Coordinators" },
    "underwriting": { singular: "Underwriting", plural: "Underwriting" },
    "buyer": { singular: "Buyer", plural: "Buyers" },
    "integrator": { singular: "Integrator", plural: "Integrators" },
};

/**
 * Returns the appropriate display label for a given expertise key.
 * This is a standalone utility function that can be used anywhere in your app.
 *
 * @param {string} expertise - The expertise key from the backend (e.g., "mls_agent").
 * @param {boolean} [isPlural=false] - If true, returns the plural form of the label.
 * @returns {string | null} The display label string, or null if the expertise key is not recognized.
 */
export function getExpertiseLabel(expertise: string, isPlural: boolean = false): string | null {
    if (!expertise) {
        return null;
    }

    const normalizedExpertise = expertise.toLowerCase() as ExpertiseKey;
    const expertiseInfo = EXPERTISE_DATA[normalizedExpertise];

    if (!expertiseInfo) {
        console.warn(`[getExpertiseLabel] Unknown expertise value: "${expertise}"`);
        return null;
    }

    return isPlural ? expertiseInfo.plural : expertiseInfo.singular;
}


//=================================================================
//  BADGE COMPONENT
//=================================================================

// A map from expertise key to Tailwind CSS classes for color styling.
// Includes dark mode classes for better theming support.
const EXPERTISE_COLOR_CLASSES: Partial<Record<ExpertiseKey, string>> = {
    acquisition: "border-transparent bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
    disposition: "border-transparent bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
    mls_agent: "border-transparent bg-blue-200 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    lender: "border-transparent bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
    builder: "border-transparent bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    buyer: "border-transparent bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

// Default styling for any expertise that doesn't have a specific color defined.
const DEFAULT_COLOR_CLASSES = "border-transparent bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200";

interface ExpertiseBadgeProps {
    /**
     * The expertise key from the backend (e.g., "mls_agent", "acquisition").
     * The component is case-insensitive to this prop.
     */
    expertise: string;
    /**
     * Determines if the plural form of the label should be displayed.
     * @default false
     */
    isPlural?: boolean;
    className?: string;
}

/**
 * A component that displays a styled badge for a user expertise.
 * It automatically handles the correct label and color based on the expertise prop.
 */
export function ExpertiseBadge({ expertise, className, isPlural = false }: ExpertiseBadgeProps) {
    // 1. Get the display label for the badge using the utility function.
    const label = getExpertiseLabel(expertise, isPlural);

    // 2. If the expertise is invalid or not found, render nothing to avoid errors.
    if (!label) {
        return null;
    }

    // 3. Determine the color style for the badge.
    const normalizedExpertise = expertise.toLowerCase() as ExpertiseKey;
    const colorClasses = EXPERTISE_COLOR_CLASSES[normalizedExpertise] || DEFAULT_COLOR_CLASSES;

    // 4. Render the Badge component with the correct label and styles.
    return (
        <Badge className={cn(colorClasses, "font-light", className)}>
            {label}
        </Badge>
    );
}


interface ExpertiseDropdownProps {
    /**
     * An array of the currently selected expertise keys.
     */
    value: string[];
    /**
     * A callback function that is called when the selection changes.
     * It receives an array of the new selected expertise keys.
     */
    onChange: (value: string[]) => void;
    className?: string;
}


export function ExpertiseDropdown({
    value,
    onChange,
    className,
}: ExpertiseDropdownProps) {
    const [open, setOpen] = React.useState(false);

    const handleSelect = (currentValue: string) => {
        const newValue = value.includes(currentValue)
            ? value.filter((item) => item !== currentValue)
            : [...value, currentValue];
        onChange(newValue);
    };

    const expertiseOptions = Object.keys(EXPERTISE_DATA);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className={cn("w-[200px] justify-between", className)}
                >
                    {value.length > 1
                        ? `Expertise (${value.length})`
                        : value.length === 1
                            ? getExpertiseLabel(value[0])
                            : "Select Expertise"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-xs p-0">
                <Command>
                    <CommandInput placeholder="Search expertise..." />
                    <CommandList>
                        <CommandEmpty>No expertise found.</CommandEmpty>
                        <CommandGroup>
                            {expertiseOptions.map((expertiseKey) => {
                                const isSelected = value.includes(expertiseKey);
                                return (
                                    <CommandItem
                                        key={expertiseKey}
                                        // We handle the selection logic on a pointer event (click) to prevent the popover from closing.
                                        // The onSelect prop is what causes the popover to close by default.
                                        className="cursor-pointer [&_svg:not([class*='text-'])]:text-primary-foreground"
                                        onPointerDown={() => handleSelect(expertiseKey)}
                                    >
                                        <Checkbox
                                            className="mr-2" // The problematic class has been removed.
                                            checked={isSelected}
                                            id={expertiseKey}
                                            aria-labelledby={`${expertiseKey}-label`}
                                        />
                                        <span id={`${expertiseKey}-label`} className="w-full">
                                            {getExpertiseLabel(expertiseKey)}
                                        </span>
                                    </CommandItem>
                                );
                            })}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
