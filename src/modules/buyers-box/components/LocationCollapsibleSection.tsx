"use client";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, MapPin } from "lucide-react";
import React from "react";
import MapIcon from "@/assets/icons/map.svg?react"
interface LocationCollapsibleSectionProps {
  location: string;
  buyBoxCount: number;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export default function LocationCollapsibleSection({
  location,
  buyBoxCount,
  children,
  defaultOpen = false,
}: LocationCollapsibleSectionProps) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="rounded-lg border border-border bg-card"
    >
      <CollapsibleTrigger className="w-full">
        <div className="hover:bg-muted/50 flex cursor-pointer items-center justify-between p-3 sm:p-4 transition-colors bg-muted">
          <div className="flex items-center gap-2 sm:gap-3">
            <MapIcon className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
            <h3 className="font-poppins text-base sm:text-lg font-semibold text-foreground">{location}</h3>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="font-poppins text-xs sm:text-sm text-muted-foreground">
              {buyBoxCount} Buy Box{buyBoxCount !== 1 ? 'es' : ''}
            </span>
            {isOpen ? (
              <ChevronDown className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
            )}
          </div>
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden">
        <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}
