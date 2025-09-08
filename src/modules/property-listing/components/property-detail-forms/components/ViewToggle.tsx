import { LayoutGrid, List } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

export function ViewToggle({
  value,
  onChange,
}: {
  value: "list" | "grid";
  onChange: (v: "list" | "grid") => void;
}) {
  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={(v) => {
        if (v === "list" || v === "grid") onChange(v);
      }}
      variant="outline"
      className={cn("bg-background", useIsMobile() && "hidden")}
    >
      <ToggleGroupItem
        value="list"
        aria-label="Switch to list view"
        className="data-[state=on]:text-primary px-3 h-8 w-8 p-0"
      >
        <List className="h-4 w-4" />
      </ToggleGroupItem>
      <ToggleGroupItem
        value="grid"
        aria-label="Switch to grid view"
        className="data-[state=on]:text-primary px-3 h-8 w-8 p-0"
      >
        <LayoutGrid className="h-4 w-4" />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
