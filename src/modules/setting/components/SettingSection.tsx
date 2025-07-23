import type { JSX } from "react";
import { cn } from "@/lib/utils";
interface SettingSectionProp extends React.HTMLAttributes<HTMLDivElement> {
    children?: React.ReactNode;
    className?: string;
}
export default function SettingSection({ children, className, ...rest }: SettingSectionProp): JSX.Element {
    return (
        <div {...rest} className={cn("border rounded-lg p-4 flex flex-col lg:flex-row gap-6 md:gap-10 lg:gap-20", className)}>
            {children}
        </div>
    )
}
