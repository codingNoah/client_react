"use client";

import * as React from "react";
import { MapPin, X } from "lucide-react";

// Assuming EnhancedInput is in the same directory or a components folder
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EnhancedInput } from "@/components/shared/EnhancedInput";

/**
 * A component for adding and displaying desirable locations, using a
 * custom EnhancedInput for the search field.
 *
 * This component follows shadcn/ui conventions and the semantic color guide.
 * It manages a list of locations, allowing users to add new ones via the
 * input and remove existing ones by clicking the 'x' on a badge.
 */
export function BuyboxLocation() {
  const [locations, setLocations] = React.useState([
    "Dallas, TX",
    "Houston, TX",
  ]);
  const [inputValue, setInputValue] = React.useState("");

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && inputValue.trim()) {
      setLocations((prev) => [...prev, inputValue.trim()]);
      setInputValue("");
      event.preventDefault();
    }
  };

  const handleRemoveLocation = (locationToRemove: string) => {
    setLocations((prev) => prev.filter((loc) => loc !== locationToRemove));
  };

  return (
    <Card className="bg-muted w-full">
      <CardHeader>
        <CardTitle>Add Desirable Location</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Using the custom EnhancedInput as requested */}
        <EnhancedInput
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add County, City or Zip Code"
          showLeftSeparator
          leftElement={
            // The icon's job is to draw attention; `destructive` color makes it stand out.
            <MapPin className="text-destructive size-5" />
          }
        />

        {/* Display area for selected locations */}
        <div className="border-border min-h-[100px] rounded-md border bg-white/40 p-4">
          <h4 className="text-card-foreground mb-3 text-sm font-medium">
            Desirable
          </h4>
          <div className="flex flex-wrap gap-2">
            {locations.map((location) => (
              <Badge
                key={location}
                variant="secondary"
                className="bg-accent py-1 pr-1 pl-2"
              >
                <span className="mr-1.5">{location}</span>
                <button
                  onClick={() => handleRemoveLocation(location)}
                  aria-label={`Remove ${location}`}
                  className="text-secondary-foreground/70 hover:bg-background/50 hover:text-secondary-foreground rounded-full p-0.5 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
