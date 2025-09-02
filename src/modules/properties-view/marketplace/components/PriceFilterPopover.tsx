import React, { useState } from "react";
import { FilterPopover } from "@/components/shared/FilterPopover";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const formatCurrency = (v?: number) =>
  typeof v === "number" && !isNaN(v)
    ? v.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      })
    : undefined;

export const PriceFilterPopover: React.FC = () => {
  const [min, setMin] = useState<number | undefined>(20000);
  const [max, setMax] = useState<number | undefined>(400000);
  const [draft, setDraft] = useState({ min, max });

  const summary =
    draft.min || draft.max
      ? `${formatCurrency(draft.min) || "Min"}–${formatCurrency(draft.max) || "Max"}`
      : undefined;

  const apply = () => {
    setMin(draft.min);
    setMax(draft.max);
  };
  const reset = () => setDraft({ min: undefined, max: undefined });

  return (
    <FilterPopover
      label="Price"
      activeBadge={summary}
      onClear={() => {
        setMin(undefined);
        setMax(undefined);
        setDraft({ min: undefined, max: undefined });
      }}
    >
      <div className="space-y-4">
        <div className="text-base font-semibold">Price</div>
        <div className="flex items-center gap-3">
          <Input
            placeholder="Min"
            value={draft.min ?? ""}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                min: e.target.value ? parseInt(e.target.value) : undefined,
              }))
            }
            className="h-12 w-40 rounded-md text-center font-medium"
            inputMode="numeric"
          />
          <span className="text-muted-foreground text-sm">to</span>
          <Input
            placeholder="Max"
            value={draft.max ?? ""}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                max: e.target.value ? parseInt(e.target.value) : undefined,
              }))
            }
            className="h-12 w-40 rounded-md text-center font-medium"
            inputMode="numeric"
          />
        </div>
        <div className="mt-2 flex justify-end gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={reset}
            disabled={!draft.min && !draft.max}
          >
            Reset
          </Button>
          <Button
            size="sm"
            onClick={apply}
            disabled={draft.min === min && draft.max === max}
          >
            Apply
          </Button>
        </div>
      </div>
    </FilterPopover>
  );
};
