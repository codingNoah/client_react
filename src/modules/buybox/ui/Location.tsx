"use client";

import * as React from "react";
import { MapPin, X } from "lucide-react";

// Assuming EnhancedInput is in the same directory or a components folder
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EnhancedInput } from "@/components/shared/EnhancedInput";
import {
  useRegionAutocomplete,
  type RegionSelection,
  buildRegion,
} from "@/hooks/useRegionAutocomplete";
import { useGoogleMaps } from "@/hooks/useGoogleMaps";

/**
 * A component for adding and displaying desirable locations, using a
 * custom EnhancedInput for the search field.
 *
 * This component follows shadcn/ui conventions and the semantic color guide.
 * It manages a list of locations, allowing users to add new ones via the
 * input and remove existing ones by clicking the 'x' on a badge.
 */
export function BuyboxLocation() {
  const [regions, setRegions] = React.useState<RegionSelection[]>([]);
  const [inputValue, setInputValue] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null!);
  const [suggestions, setSuggestions] = React.useState<
    {
      description: string;
      place_id: string;
    }[]
  >([]);
  const [activeIndex, setActiveIndex] = React.useState<number>(-1);
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Ensure Google Places library is loaded (was missing, causing no requests)
  const apiKey = (import.meta as any).env.VITE_GOOGLE_MAPS_API_KEY as
    | string
    | undefined;
  const mapsReady = useGoogleMaps(apiKey);

  // Lightweight prediction fetch using AutocompleteService so we can control list & hover styles.
  React.useEffect(() => {
    const val = inputValue.trim();
    if (!val) {
      setSuggestions([]);
      return;
    }
    if (
      !mapsReady ||
      !(window as any).google?.maps?.places?.AutocompleteService
    ) {
      // Library not yet ready; skip until loaded
      return;
    }
    const service = new (
      window as any
    ).google.maps.places.AutocompleteService();
    service.getPlacePredictions(
      {
        input: val,
        types: ["(regions)"], // restrict to regions; we'll still post-filter in UI
        componentRestrictions: { country: "us" },
      },
      (preds: any[], status: string) => {
        if (status !== "OK" || !preds) {
          setSuggestions([]);
          return;
        }
        // Keep only those that look like city, county, or zip (postal_code, locality, admin_area_level_2)
        const filtered = preds
          .filter((p) =>
            p.types?.some((t: string) =>
              [
                "postal_code",
                "locality",
                "administrative_area_level_2",
              ].includes(t),
            ),
          )
          .slice(0, 8)
          .map((p) => ({
            description: p.description.replace(/, USA$/i, ""),
            place_id: p.place_id,
          }));
        setSuggestions(filtered);
        setActiveIndex(-1);
        if (filtered.length) setOpen(true);
      },
    );
  }, [inputValue, mapsReady]);

  const addRegion = (r: RegionSelection) => {
    setRegions((prev) => {
      if (prev.some((p) => p.label === r.label)) return prev; // dedupe
      return [...prev, r];
    });
    setInputValue("");
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
    setSuggestions([]);
  };

  const removeRegion = (label: string) => {
    setRegions((prev) => prev.filter((r) => r.label !== label));
  };

  useRegionAutocomplete(inputRef, {
    country: "us",
    onRegion: addRegion,
    onInvalid: (msg) => setError(msg),
    disableNative: true,
  });

  const handleSuggestionClick = (idx: number) => {
    const item = suggestions[idx];
    if (!item) return;
    const display = item.description;
    if (inputRef.current) inputRef.current.value = display;
    setInputValue(display);
    if ((window as any).google?.maps?.Geocoder) {
      const geocoder = new (window as any).google.maps.Geocoder();
      geocoder.geocode(
        { placeId: item.place_id },
        (results: any, status: string) => {
          if (status === "OK" && results?.[0]) {
            const region = buildRegion(results[0]);
            if (region) addRegion(region);
          }
        },
      );
    }
    setSuggestions([]);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!suggestions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      handleSuggestionClick(activeIndex);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  // show dropdown on focus
  const onFocus = () => {
    if (suggestions.length) setOpen(true);
  };

  // outside click to close
  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <Card className="bg-muted w-full">
      <CardHeader>
        <CardTitle>Add Desirable Location</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Input with custom suggestions dropdown */}
        <div className="relative" ref={containerRef}>
          <EnhancedInput
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
            placeholder="Add City, County or Zip"
            showLeftSeparator
            leftElement={<MapPin className="text-destructive size-5" />}
            disabled={!mapsReady}
          />
          {!mapsReady && (
            <p className="text-muted-foreground mt-1 text-xs">Loading maps…</p>
          )}
          {open && suggestions.length > 0 && (
            <ul
              className="fixed z-50 mt-1 max-h-72 w-[var(--loc-width,300px)] overflow-y-auto rounded-md border bg-white shadow-md"
              style={{
                top:
                  (containerRef.current?.getBoundingClientRect().bottom || 0) +
                  window.scrollY +
                  4,
                left:
                  (containerRef.current?.getBoundingClientRect().left || 0) +
                  window.scrollX,
                width: containerRef.current?.getBoundingClientRect().width,
              }}
            >
              {suggestions.map((s, i) => (
                <li
                  key={s.place_id}
                  onMouseEnter={() => setActiveIndex(i)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSuggestionClick(i);
                  }}
                  className={`flex cursor-pointer items-center gap-2 px-3 py-2 text-sm ${
                    i === activeIndex ? "bg-accent" : "hover:bg-accent/60"
                  }`}
                >
                  <MapPin className="text-destructive h-4 w-4" />
                  <span>{s.description}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {error && (
          <p className="text-xs text-red-500" role="alert">
            {error}
          </p>
        )}

        {/* Display area for selected locations */}
        <div className="border-border min-h-[100px] rounded-md border bg-white/40 p-4">
          <h4 className="text-card-foreground mb-3 text-sm font-medium">
            Desirable
          </h4>
          <div className="flex flex-wrap gap-2">
            {regions.map((r) => (
              <Badge
                key={r.label}
                variant="secondary"
                className="bg-accent py-1 pr-1 pl-2"
              >
                <span className="mr-1.5">{r.label}</span>
                <button
                  onClick={() => removeRegion(r.label)}
                  aria-label={`Remove ${r.label}`}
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
