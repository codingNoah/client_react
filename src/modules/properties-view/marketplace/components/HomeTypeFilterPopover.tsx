import React, { useState } from "react";
import { FilterPopover } from "@/components/shared/FilterPopover";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const homeTypes = [
  { value: "single_house", label: "Single House", icon: "🏠" },
  { value: "condo", label: "Condo/Townhouse", icon: "🏢" },
  { value: "multi_2_4", label: "Multi-family 2-4", icon: "🏢" },
  { value: "multi_5_plus", label: "Multi-family 5+", icon: "🏢" },
  { value: "mobile_home", label: "Mobile Home", icon: "🚐" },
  { value: "land", label: "Land", icon: "🌳" },
  { value: "mobile_home_park", label: "Mobile Home Park", icon: "🏘️" },
  { value: "rv_park", label: "RV Park", icon: "🚐" },
];

export const HomeTypeFilterPopover: React.FC = () => {
  const [selected, setSelected] = useState<string[]>([
    "single_house",
    "multi_5_plus",
    "mobile_home_park",
  ]);
  const [temp, setTemp] = useState<string[]>(selected);

  const toggle = (val: string) => {
    setTemp((prev) =>
      prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val],
    );
  };

  const apply = () => setSelected(temp);
  const reset = () => setTemp([]);

  const selectedLabels = selected.map(
    (v) => homeTypes.find((h) => h.value === v)?.label || v,
  );

  // First label, then "+N" for the rest
  const activeBadge =
    selectedLabels.length === 0
      ? []
      : selectedLabels.length === 1
        ? [selectedLabels[0]]
        : [selectedLabels[0], `+${selectedLabels.length - 1}`];

  return (
    <FilterPopover
      label="Home Type"
      activeBadge={activeBadge}
      onClear={() => {
        setSelected([]);
        setTemp([]);
      }}
      maxWidth="max-w-[760px]"
    >
      <div className="grid grid-cols-4 gap-4">
        {homeTypes.map((h) => {
          const isActive = temp.includes(h.value);
          return (
            <button
              type="button"
              key={h.value}
              onClick={() => toggle(h.value)}
              className={cn(
                "flex h-28 flex-col items-center justify-center gap-2 rounded-lg border p-2 text-sm transition-colors",
                isActive
                  ? "border-blue-500 bg-blue-50 text-blue-600 shadow-sm"
                  : "hover:bg-accent/50",
              )}
            >
              <span className="text-2xl" aria-hidden>
                {h.icon}
              </span>
              <span className={cn(isActive && "", "text-sm")}>{h.label}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={reset}
          disabled={temp.length === 0}
        >
          Reset
        </Button>
        <Button
          size="sm"
          onClick={apply}
          disabled={JSON.stringify(temp) === JSON.stringify(selected)}
        >
          Apply
        </Button>
      </div>
    </FilterPopover>
  );
};
