import * as React from "react"
import { cn } from "@/lib/utils" // Your shadcn/ui utility
import { Input } from "@/components/ui/input" // Import the base Input

// Define the new props our component will accept
export interface EnhancedInputProps extends React.ComponentProps<"input"> {
    leftElement?: React.ReactNode
    rightElement?: React.ReactNode
    showLeftSeparator?: boolean
    showRightSeparator?: boolean
    // Allows custom styling on the wrapper div
    containerClassName?: string
}

const EnhancedInput = React.forwardRef<HTMLInputElement, EnhancedInputProps>(
    (
        {
            className,
            containerClassName,
            leftElement,
            rightElement,
            showLeftSeparator,
            showRightSeparator,
            ...props
        },
        ref
    ) => {
        return (
            // The main container. It mimics the input's style and handles focus state for the whole group.
            <div
                className={cn(
                    "flex h-10 w-full items-center rounded-md border border-input bg-popover text-sm ring-offset-background",
                    // This is the magic for showing the focus ring on the container
                    "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
                    // Handle disabled state
                    "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
                    // Handle error state using has selector on the inner input's aria-invalid attribute
                    "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40",
                    containerClassName
                )}
            >
                {/* Left Element */}
                {leftElement && (
                    <div className="flex h-full items-center pl-2 pr-2 text-muted-foreground">
                        {leftElement}
                    </div>
                )}

                {/* Left Separator */}
                {leftElement && showLeftSeparator && (
                    <div className="h-5 w-px bg-border" />
                )}

                {/* The actual Input component */}
                <Input
                    {...props}
                    ref={ref}
                    className={cn(
                        // Reset all styling on the input itself to make it seamless
                        "h-full flex-1 border-0 px-3 py-2 shadow-none bg-popover",
                        "focus-visible:ring-0 focus-visible:outline-none focus-visible:ring-offset-0",
                        className
                    )}
                />

                {/* Right Separator */}
                {rightElement && showRightSeparator && (
                    <div className="h-5 w-px bg-border" />
                )}

                {/* Right Element (can be an icon or a button) */}
                {rightElement && (
                    <div className="flex h-full items-center pr-3 pl-2 text-muted-foreground">
                        {rightElement}
                    </div>
                )}
            </div>
        )
    }
)

EnhancedInput.displayName = "EnhancedInput"

export { EnhancedInput }