import React from "react";
import { useFormContext } from "react-hook-form";
import { MapPin, X } from "lucide-react";
import { EnhancedInput } from "@/components/shared/EnhancedInput";
import { Badge } from "@/components/ui/badge";

export const LocationsStep: React.FC = () => {
  const { watch, setValue } = useFormContext();
  const locations: string[] = watch("locationSection.locations");
  const [inputValue, setInputValue] = React.useState("");

  const add = (loc: string) => {
    const v = loc.trim();
    if (!v) return;
    if (locations.includes(v)) return;
    setValue("locationSection.locations", [...locations, v]);
    setInputValue("");
  };

  const remove = (loc: string) => {
    setValue(
      "locationSection.locations",
      locations.filter((l) => l !== loc),
    );
  };

  return (
    <div className="space-y-6">
      <div className="relative">
        <EnhancedInput
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(inputValue);
            }
          }}
          placeholder="Add City, County or Zip"
          showLeftSeparator
          leftElement={<MapPin className="text-destructive size-5" />}
        />
        <p className="text-muted-foreground mt-2 text-xs">
          Press Enter to add location.
        </p>
      </div>
      <div className="border-border min-h-[100px] rounded-md border bg-white/40 p-4">
        <h4 className="text-card-foreground mb-3 text-sm font-medium">
          Locations
        </h4>
        <div className="flex flex-wrap gap-2">
          {locations.map((loc) => (
            <Badge
              key={loc}
              variant="secondary"
              className="bg-accent py-1 pr-1 pl-2"
            >
              <span className="mr-1.5">{loc}</span>
              <button
                onClick={() => remove(loc)}
                aria-label={`Remove ${loc}`}
                className="text-secondary-foreground/70 hover:bg-background/50 hover:text-secondary-foreground rounded-full p-0.5 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
};
