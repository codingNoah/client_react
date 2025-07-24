import type { JSX } from "react";
import { cn } from "@/lib/utils";
interface SettingSectionProp extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
}
export default function SettingSection({
  children,
  className,
  ...rest
}: SettingSectionProp): JSX.Element {
  return (
    <div
      {...rest}
      className={cn(
        "flex flex-col gap-6 rounded-lg border p-4 md:gap-10 lg:flex-row lg:gap-20",
        className,
      )}
    >
      {children}
    </div>
  );
}
