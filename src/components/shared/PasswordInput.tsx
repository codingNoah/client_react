import React, { useState } from "react"
import { Eye, EyeOff } from "lucide-react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"

/**
 * We use React.forwardRef to pass the ref from react-hook-form's `field` object
 * down to the actual <input> element. This is crucial for functionality like
 * focusing on an input in case of an error.
 */
const PasswordInput =({ className,ref, ...props }: React.ComponentProps<"input">) => {
    const [showPassword, setShowPassword] = useState(false)

    return (
      <div className="relative">
        <Input
          type={showPassword ? "text" : "password"}
          className={cn("pr-10", className)} // Add padding to the right for the icon
          ref={ref}
          
          {...props}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 cursor-pointer"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? (
            <EyeOff className="h-5 w-5" />
          ) : (
            <Eye className="h-5 w-5" />
          )}
        </button>
      </div>
    )
}

PasswordInput.displayName = "PasswordInput"

export { PasswordInput }