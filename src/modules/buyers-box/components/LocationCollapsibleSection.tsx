"use client";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, MapPin } from "lucide-react";
import React from "react";
import MapIcon from "@/assets/icons/map.svg?react";
import { useGetBuyerBuyBoxsQuery } from "@/redux/api/buybox/buyboxAPI";
import BuyBoxCard from "./BuyBoxCard";
interface LocationCollapsibleSectionProps {
  location: string;
  stateID: string;
  buyBoxCount: number;
  children?: React.ReactNode;
  defaultOpen?: boolean;
}

export default function LocationCollapsibleSection({
  location,
  buyBoxCount,
  children,
  stateID,
  defaultOpen = false,
}: LocationCollapsibleSectionProps) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);
  const { data: res } = useGetBuyerBuyBoxsQuery(stateID, {
    skip: !isOpen, // only fetch when the sheet/dialog is open
  });

  const buyBoxs = res?.data || [];
  console.log("buyBoxs", buyBoxs, stateID);
  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="border-border bg-card rounded-lg border"
    >
      <CollapsibleTrigger className="w-full">
        <div className="hover:bg-muted/50 bg-muted flex cursor-pointer items-center justify-between p-3 transition-colors sm:p-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <MapIcon className="h-4 w-4 text-red-500 sm:h-5 sm:w-5" />
            <h3 className="font-poppins text-foreground text-base font-semibold sm:text-lg">
              {location}
            </h3>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="font-poppins text-muted-foreground text-xs sm:text-sm">
              {buyBoxCount} Buy Box{buyBoxCount !== 1 ? "es" : ""}
            </span>
            {isOpen ? (
              <ChevronDown className="text-muted-foreground h-4 w-4 sm:h-5 sm:w-5" />
            ) : (
              <ChevronRight className="text-muted-foreground h-4 w-4 sm:h-5 sm:w-5" />
            )}
          </div>
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden">
        <div className="space-y-3 p-3 sm:space-y-4 sm:p-4">
          {buyBoxs.map((buyBox) => (
            <BuyBoxCard
              key={`${buyBox.city}-${buyBox.state}`}
              city={buyBox.city || ""}
              state={buyBox.state}
              status={"active"}
              priceRange={"buyBox.priceRange"}
              criteria={buyBox.criteria}
              strategy={buyBox.strategy}
              onMoreDetails={
                () => console.log("More details...")
                // handleMoreDetails(buyBox.city, buyBox.state)
              }
            />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
