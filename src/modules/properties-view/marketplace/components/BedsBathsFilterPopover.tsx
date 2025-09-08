import React, { useState } from "react";
import { FilterPopover } from "@/components/shared/FilterPopover";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

const bedOptions = ["Any", "Studio", "1", "2", "3", "4", "5"];
const bathOptions = ["Any", "1", "1.5", "2", "2.5", "3", "4"];

function Pill({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-10 min-w-12 rounded-md border px-3 text-sm font-medium transition-colors select-none",
        active
          ? "border-blue-500 bg-blue-50 text-blue-600"
          : "hover:bg-accent/50",
      )}
    >
      {children}
    </button>
  );
}

function formatLabel(o: string, exact: boolean) {
  // Add "+" when NOT exact, for numeric-ish options (exclude Any / Studio)
  if (o === "Any" || o === "Studio") return o;
  return exact ? o : `${o}+`;
}

export const BedsBathsFilterPopover: React.FC = () => {
  const [beds, setBeds] = useState<string>("Any");
  const [baths, setBaths] = useState<string>("Any");
  const [exactBeds, setExactBeds] = useState(false);
  const [exactBaths, setExactBaths] = useState(false);

  const summaryParts: string[] = [];
  if (beds !== "Any")
    summaryParts.push(
      `${formatLabel(beds, exactBeds)} beds${exactBeds ? "" : "+"}`,
    );
  if (baths !== "Any")
    summaryParts.push(
      `${formatLabel(baths, exactBaths)} baths${exactBaths ? " " : "+"}`,
    );
  const summary = summaryParts.join(" / ");

  return (
    <FilterPopover
      label="Beds & Baths"
      activeBadge={summary || undefined}
      onClear={() => {
        setBeds("Any");
        setBaths("Any");
        setExactBeds(false);
        setExactBaths(false);
      }}
      maxWidth="max-w-[560px]"
    >
      <div className="flex flex-col gap-4">
        <div className="space-y-4">
          <div className="text-base font-semibold">Beds</div>
          <div className="flex flex-wrap gap-2">
            {bedOptions.map((o) => (
              <Pill key={o} active={beds === o} onClick={() => setBeds(o)}>
                {formatLabel(o, exactBeds)}
              </Pill>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm font-medium">
            <Checkbox
              checked={exactBeds}
              onCheckedChange={(v) => setExactBeds(!!v)}
            />
            Use exact match
          </label>
        </div>
        <Separator />
        <div className="space-y-4">
          <div className="text-base font-semibold">Baths</div>
          <div className="flex flex-wrap gap-2">
            {bathOptions.map((o) => (
              <Pill key={o} active={baths === o} onClick={() => setBaths(o)}>
                {formatLabel(o, exactBaths)}
              </Pill>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm font-medium">
            <Checkbox
              checked={exactBaths}
              onCheckedChange={(v) => setExactBaths(!!v)}
            />
            Use exact match
          </label>
        </div>
        <div className="mt-2 flex justify-end gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setBeds("Any");
              setBaths("Any");
              setExactBeds(false);
              setExactBaths(false);
            }}
            disabled={
              beds === "Any" && baths === "Any" && !exactBeds && !exactBaths
            }
          >
            Reset
          </Button>
          <Button size="sm">Apply</Button>
        </div>
      </div>
    </FilterPopover>
  );
};
