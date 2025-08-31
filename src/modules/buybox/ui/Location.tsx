"use client";

import * as React from "react";
import { MapPin, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EnhancedInput } from "@/components/shared/EnhancedInput";
import {
  useRegionAutocomplete,
  type RegionSelection,
} from "@/hooks/useRegionAutocomplete";
import { useGoogleMaps } from "@/hooks/useGoogleMaps";
import { useFormContext } from "react-hook-form";
import type { MergedFormData } from "../context/buyboxWizardSchemas";

// Plain-string location selector integrated with RHF form.
export function BuyboxLocation() {
  const { watch, setValue } = useFormContext<MergedFormData>();
  const locations: string[] = watch("locationSection.locations") || [];
  const [inputValue, setInputValue] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null!);
  const [suggestions, setSuggestions] = React.useState<
    { description: string; place_id: string }[]
  >([]);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const apiKey = (import.meta as any).env.VITE_GOOGLE_MAPS_API_KEY as
    | string
    | undefined;
  const mapsReady = useGoogleMaps(apiKey);

  // Fetch predictions
  React.useEffect(() => {
    const val = inputValue.trim();
    if (!val) {
      setSuggestions([]);
      return;
    }
    if (
      !mapsReady ||
      !(window as any).google?.maps?.places?.AutocompleteService
    )
      return;
    const service = new (
      window as any
    ).google.maps.places.AutocompleteService();
    service.getPlacePredictions(
      {
        input: val,
        types: ["(regions)"],
        componentRestrictions: { country: "us" },
      },
      (preds: any[], status: string) => {
        if (status !== "OK" || !preds) {
          setSuggestions([]);
          return;
        }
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
        setOpen(filtered.length > 0);
      },
    );
  }, [inputValue, mapsReady]);

  const addLabel = (label: string) => {
    const trimmed = label.trim();
    if (!trimmed || locations.includes(trimmed)) return;
    setValue("locationSection.locations", [...locations, trimmed], {
      shouldDirty: true,
      shouldTouch: true,
    });
    setInputValue("");
    if (inputRef.current) inputRef.current.value = "";
    setSuggestions([]);
    setOpen(false);
    setError(null);
  };

  const removeLabel = (label: string) => {
    setValue(
      "locationSection.locations",
      locations.filter((l) => l !== label),
      { shouldDirty: true, shouldTouch: true },
    );
  };

  // Manual patterns via Enter / native disabled autocomplete
  useRegionAutocomplete(inputRef, {
    country: "us",
    onRegion: (r: RegionSelection) => addLabel(r.label),
    onInvalid: (msg) => setError(msg),
    disableNative: true,
  });

  const handleSuggestionClick = (idx: number) => {
    const item = suggestions[idx];
    if (!item) return;
    addLabel(item.description);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        e.preventDefault();
        handleSuggestionClick(activeIndex);
        return;
      }
      if (inputValue.trim()) {
        e.preventDefault();
        addLabel(inputValue);
      }
    } else if (e.key === "ArrowDown" && suggestions.length) {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp" && suggestions.length) {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const onFocus = () => {
    if (suggestions.length) setOpen(true);
  };

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) setOpen(false);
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
        <div className="border-border min-h-[100px] rounded-md border bg-white/40 p-4">
          <h4 className="text-card-foreground mb-3 text-sm font-medium">
            Desirable
          </h4>
          <div className="flex flex-wrap gap-2">
            {locations.map((label) => (
              <Badge
                key={label}
                variant="secondary"
                className="bg-accent py-1 pr-1 pl-2"
              >
                <span className="mr-1.5">{label}</span>
                <button
                  onClick={() => removeLabel(label)}
                  aria-label={`Remove ${label}`}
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
