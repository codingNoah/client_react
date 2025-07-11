import React from "react"
// 1. Import PatternFormat and its props instead of NumericFormat
import { PatternFormat, type PatternFormatProps } from "react-number-format"

import { cn } from "@/lib/utils"

// Copied directly from your FormNumericInput component for consistency
const inputVariants = [
    "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
    "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
    "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
]

/**
 * 2. Define a custom props interface based on PatternFormatProps.
 * This allows us to pass through any of react-number-format's pattern-specific props
 * like `format`, `mask`, `allowEmptyFormatting`, etc.
 */
export type FormPatternInputProps = PatternFormatProps

/**
 * We use React.forwardRef to pass the `ref` from react-hook-form's `field` object
 * down to the actual <input> element rendered by PatternFormat.
 */
const FormPatternInput = React.forwardRef<HTMLInputElement, FormPatternInputProps>(
    ({ className, ...props }, ref) => {
        return (
            // 3. Use the <PatternFormat> component here.
            <PatternFormat
                // The rest of the implementation is identical to your FormNumericInput.
                // Pass the ref down to the underlying input element.
                getInputRef={ref}
                // Combine the default input styles with any custom classes passed in.
                className={cn(...inputVariants, className)}
                // Pass all other props through to the PatternFormat component.
                {...props}
            />
        )
    }
)
FormPatternInput.displayName = "FormPatternInput"

export { FormPatternInput }