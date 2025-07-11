import React from "react"
import { NumericFormat, type NumericFormatProps,  } from "react-number-format"

import { cn } from "@/lib/utils"

/**
 * We are defining a custom props interface for our component.
 * It inherits all the props from the original NumericFormat component.
 * This allows us to pass through any of react-number-format's props
 * like `prefix`, `suffix`, `decimalScale`, etc.
 */
export type FormNumericInputProps = NumericFormatProps

const inputVariants = ["file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
    "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
    "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",]

/**
 * We use React.forwardRef to pass the `ref` from react-hook-form's `field` object
 * down to the actual <input> element rendered by NumericFormat. This is crucial
 * for react-hook-form to be able to focus on the input in case of an error.
 */
const FormNumericInput = React.forwardRef<HTMLInputElement, FormNumericInputProps>(
    ({ className, ...props }, ref) => {
        return (
            <NumericFormat
                // Pass the ref down to the underlying input element.
                getInputRef={ref}
                // Combine the default input styles with any custom classes passed in.
                className={cn(...inputVariants, className)}
                // Pass all other props through to the NumericFormat component.
                {...props}
            />
        )
    }
)
FormNumericInput.displayName = "FormNumericInput"



export { FormNumericInput }