import * as React from "react"
// 1. Import useId from React
import { useId } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface StyledCheckboxProps extends React.ComponentProps<typeof Checkbox> {
    label: string;
}

const StyledCheckbox = React.forwardRef<
    React.ComponentRef<typeof Checkbox>,
    StyledCheckboxProps
>(({ className, label, id, checked, ...props }, ref) => {

    // 2. Generate a stable, unique ID for this component instance.
    // This ID is guaranteed to be unique across your entire application.
    const generatedId = useId()

    // 3. Prioritize a manually passed `id`, but fall back to the generated one.
    // This prevents any possible collisions.
    const checkboxId = id || generatedId

    return (
        <Label
            htmlFor={checkboxId}
            className={cn(
                "flex items-center space-x-2 bg-muted rounded-md border border-input px-3 py-3 transition-colors hover:bg-accent hover:text-accent-foreground",
                checked && "border-primary/50 bg-accent",
                className
            )}
        >
            <Checkbox ref={ref} id={checkboxId} checked={checked} {...props} />
            {label}
        </Label>
    );
});

StyledCheckbox.displayName = "StyledCheckbox";

export { StyledCheckbox };