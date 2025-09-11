import { Card } from "@/components/ui/card";
import { EnhancedInput } from "@/components/shared/EnhancedInput";
import { Button } from "@/components/ui/button";
import { Search, User, Plus, Filter } from "lucide-react";
import ReiDirectoryLogo from "@/assets/images/reidirectory_com.svg";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ExpertiseDropdown } from "@/components/shared/ExpertiseBadge";
import { useState, useEffect } from "react";
import RegionMultiSelectInput from "@/components/shared/RegionMultiSelectInput";
import { useReiDirectoryContext } from "../context/useReiDirectory";

export default function ReiHeader() {
  const isMobile = useIsMobile();
  const { filters, setFilter } = useReiDirectoryContext();
  const [selectedExpertise, setSelectedExpertise] = useState<string[]>(
    filters.expertise ? [filters.expertise] : [],
  );

  // keep local expertise selection in sync if filters reset externally
  useEffect(() => {
    if (!filters.expertise) {
      setSelectedExpertise([]);
    }
  }, [filters.expertise]);

  // Inline filters content (avoid defining a nested component that remounts each render and steals focus)
  const filtersContent = (
    <div className="flex w-full max-w-5xl flex-1 flex-col flex-wrap items-center justify-center gap-4 pr-4 sm:flex-row lg:w-auto lg:flex-nowrap">
      <EnhancedInput
        placeholder="Search By Name"
        leftElement={<User className="text-primary h-5 w-5" />}
        rightElement={<Search className="text-muted-foreground h-5 w-5" />}
        containerClassName="w-full sm:w-auto flex-1 max-w-xl"
        value={filters.name || ""}
        onChange={(e) => setFilter("name", e.target.value)}
      />
      <div className="max-w-xl flex-1">
        <RegionMultiSelectInput
          value={filters.city ? [{ label: filters.city, kind: "city" }] : []}
          onChange={(value) => setFilter("city", value[0]?.label || "")}
          allowedKinds={["city"]}
          placeholder="Search cities only"
          showInlineChips={true}
          showChipsAbove={false}
          multi={false}
          showSearchAgainOnSingle={false}
        />
      </div>
      <ExpertiseDropdown
        onChange={(value) => {
          setSelectedExpertise(value);
          setFilter("expertise", value[0] || "");
        }}
        value={selectedExpertise}
      />
    </div>
  );
  return (
    <Card className="bg-card rounded-lg border-none p-4 shadow-none">
      <div className="flex flex-col items-center justify-between gap-4 lg:flex-row">
        {/* Logo */}

        {isMobile ? (
          <div className="w-full space-y-2">
            <Collapsible className="flex w-full flex-col gap-2">
              <div className="flex w-full items-start justify-between gap-2 lg:w-auto">
                <img
                  src={ReiDirectoryLogo}
                  alt="REI Directory"
                  className="h-8 w-auto"
                />
                <CollapsibleTrigger asChild>
                  <Button variant="outline">
                    <Filter />
                    <span className="">Filter</span>
                  </Button>
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down flex flex-col gap-2 overflow-hidden p-1 transition-all duration-300">
                {filtersContent}
              </CollapsibleContent>
            </Collapsible>

            <div className="w-full lg:w-auto">
              <Button className="bg-primary/10 text-primary hover:bg-primary/20 w-full font-semibold">
                <Plus className="h-5 w-5" />
                Invite to Directory
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-shrink-0">
              <img
                src={ReiDirectoryLogo}
                alt="REI Directory"
                className="h-10"
              />
            </div>

            {/* Search and filter controls */}
            {filtersContent}

            {/* Invite Button */}
            <div className="w-full lg:w-auto">
              <Button className="bg-primary/10 text-primary hover:bg-primary/20 w-full font-semibold">
                <Plus className="h-5 w-5" />
                Invite to Directory
              </Button>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
