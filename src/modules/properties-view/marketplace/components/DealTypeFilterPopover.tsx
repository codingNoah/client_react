import React, { useState } from "react";
import { FilterPopover } from "@/components/shared/FilterPopover";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

const dealTypes = [
  { value: "cash", label: "Cash Deal" },
  { value: "subto", label: "SubTo" },
  { value: "hybrid", label: "Hybrid" },
  { value: "seller_finance", label: "Seller Finance" },
];

export const DealTypeFilterPopover: React.FC = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const [draft, setDraft] = useState<string[]>(selected);

  const toggle = (v: string) => {
    setDraft((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v],
    );
  };

  const apply = () => setSelected(draft);
  const reset = () => setDraft([]);

  const summary =
    selected.length > 0
      ? [
          (dealTypes.find((d) => d.value === selected[0])?.label ||
            selected[0]) +
            (selected.length > 1 ? ` +${selected.length - 1}` : ""),
        ]
      : [];

  return (
    <FilterPopover
      label="Deal Type"
      activeBadge={summary}
      onClear={() => {
        setSelected([]);
        setDraft([]);
      }}
    >
      <div className="space-y-4">
        <div className="space-y-3">
          {dealTypes.map((d) => {
            const checked = draft.includes(d.value);
            return (
              <label
                key={d.value}
                className="flex cursor-pointer items-center gap-3 text-sm font-medium"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => toggle(d.value)}
                />
                {d.label}
              </label>
            );
          })}
        </div>
        <div className="mt-4 flex justify-end gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={reset}
            disabled={draft.length === 0}
          >
            Reset
          </Button>
          <Button
            size="sm"
            onClick={apply}
            disabled={JSON.stringify(draft) === JSON.stringify(selected)}
          >
            Apply
          </Button>
        </div>
      </div>
    </FilterPopover>
  );
};
