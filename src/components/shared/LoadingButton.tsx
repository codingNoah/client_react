import * as React from "react";
import { Loader2 } from "lucide-react";
import { type VariantProps } from "class-variance-authority";

// 1. Import the original Button AND the `buttonVariants` object from your button file.
// We need `buttonVariants` to construct the type.
import { Button, buttonVariants } from "@/components/ui/button";

// 2. Manually define the props for our LoadingButton.
// This is the core of the fix.
export interface LoadingButtonProps
  // It includes all standard HTML button attributes (onClick, type, etc.).
  extends React.ComponentProps<"button">,
    // It includes all the CVA variants (`variant`, `size`).
    VariantProps<typeof buttonVariants> {
  // And finally, our custom props.
  isLoading: boolean;
  loadingText?: string;
}

/**
 * We use React.forwardRef to ensure our component is a perfect drop-in replacement.
 */
const LoadingButton = React.forwardRef<HTMLButtonElement, LoadingButtonProps>(
  (
    {
      isLoading,
      children,
      loadingText,
      variant,
      size,
      className,
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <Button
        ref={ref}
        variant={variant}
        size={size}
        className={className}
        {...props}
        // Ensure loading state always disables the button even if consumer passes disabled={false}
        disabled={isLoading || disabled}
      >
        {isLoading ? (
          <span className="flex items-center justify-center">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {loadingText || "Loading..."}
          </span>
        ) : (
          children
        )}
      </Button>
    );
  },
);
LoadingButton.displayName = "LoadingButton";

export { LoadingButton };
