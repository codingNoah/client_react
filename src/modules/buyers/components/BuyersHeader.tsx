import { useState } from "react";
import { Card } from "@/components/ui/card";
import { EnhancedInput } from "@/components/shared/EnhancedInput";
import { Button } from "@/components/ui/button";
import { MapPin, Search, Plus, Filter, List, Grid2x2 } from "lucide-react";
import AnimatedToggle from "@/components/shared/AnimatedToggle";
import { cn } from "@/lib/utils";
import { useBuyboxSheet } from "@/modules/buybox/context/BuyboxSheetContext";

interface BuyersHeaderProps {
  dealType: string;
  onDealTypeChange: (v: string) => void;
  locationQuery: string;
  onLocationQueryChange: (v: string) => void;
  viewMode: "table" | "grid";
  onViewModeChange: (mode: "table" | "grid") => void;
  onAddBuyer?: () => void;
}

const BuyersHeader = ({
  dealType,
  onDealTypeChange,
  locationQuery,
  onLocationQueryChange,
  viewMode,
  onViewModeChange,
  onAddBuyer,
}: BuyersHeaderProps) => {
  const [showFilters] = useState(false); // placeholder for future advanced filters panel toggle
  const { openBuybox } = useBuyboxSheet();

  return (
    <Card className="bg-card rounded-lg border-none p-2 shadow-none lg:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Breadcrumb + Toggle + Search */}
        <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:gap-5">
          <div className="text-muted-foreground flex items-center gap-1 text-sm font-medium">
            <span className="text-foreground font-semibold">My Network</span>
            <span className="opacity-60">›</span>
            <span className="text-foreground">Buyers</span>
          </div>

          <div className="w-full max-w-[170px] lg:w-auto">
            <AnimatedToggle
              options={[
                { value: "cash", label: "Cash" },
                { value: "creative", label: "Creative" },
              ]}
              value={dealType}
              onChange={onDealTypeChange}
              className="h-9"
              itemClassName="h-7"
            />
          </div>

          <div className="flex flex-1 items-center gap-2">
            <EnhancedInput
              placeholder="Search County, City or Zip Code"
              value={locationQuery}
              onChange={(e) => onLocationQueryChange(e.target.value)}
              leftElement={<MapPin className="text-destructive h-4 w-4" />}
              rightElement={
                <Search className="text-muted-foreground h-4 w-4" />
              }
              containerClassName="w-full max-w-md"
            />
            <Button
              size="icon"
              variant="outline"
              className={cn(showFilters && "bg-accent")}
            >
              {" "}
              <Filter className="h-4 w-4" />{" "}
            </Button>
          </div>
        </div>

        {/* Right: Add Buyer + View toggle */}
        <div className="flex items-center gap-2 self-end lg:self-auto">
          <Button
            onClick={() => {
              openBuybox({ mode: "NEW_BUYER", isForSelf: false });
            }}
            className="bg-primary text-primary-foreground px-4 font-semibold"
          >
            {" "}
            <Plus className="mr-1 h-4 w-4" /> Add Buyer{" "}
          </Button>
          <div className="flex overflow-hidden rounded-md border">
            <button
              onClick={() => onViewModeChange("table")}
              className={cn(
                "flex items-center justify-center px-2 py-1 text-sm transition-colors",
                viewMode === "table"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-accent",
              )}
              aria-label="Table view"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => onViewModeChange("grid")}
              className={cn(
                "flex items-center justify-center px-2 py-1 text-sm transition-colors",
                viewMode === "grid"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-accent",
              )}
              aria-label="Grid view"
            >
              <Grid2x2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default BuyersHeader;
