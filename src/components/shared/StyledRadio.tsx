import * as React from "react";
// 1. Import useId from React
import { useId } from "react";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type RadioGroupItemProps = React.ComponentProps<typeof RadioGroupItem>;

interface StyledRadioProps extends RadioGroupItemProps {
  label: string;
}

const StyledRadio = React.forwardRef<
  React.ComponentRef<typeof RadioGroupItem>,
  StyledRadioProps
>(({ className, checked, label, id, ...props }, ref) => {
  // 2. Generate a stable, unique ID.
  const generatedId = useId();

  // 3. Use the developer-provided ID if it exists, otherwise use our unique one.
  const radioId = id || generatedId;

  return (
    <Label
      htmlFor={radioId}
      className={cn(
        "styled-radio-wrapper has-data-[state=checked]:border-primary/50 has-data-[state=checked]:bg-accent border-input bg-muted hover:bg-accent hover:text-accent-foreground flex items-center space-x-2 rounded-md border px-3 py-3 transition-colors",
        checked && "border-primary bg-accent",
        className,
      )}
    >
      <RadioGroupItem ref={ref} id={radioId} {...props} className="" />
      <span className="font-medium">{label}</span>
    </Label>
  );
});

StyledRadio.displayName = "StyledRadio";

export { StyledRadio };
