"use client";

import * as React from "react";
import { MapPin, Search, X } from "lucide-react";
import {
  buildRegion as baseBuildRegion,
  type RegionSelection,
} from "@/hooks/useRegionAutocomplete";
import { useGoogleMaps } from "@/hooks/useGoogleMaps";
import { cn } from "@/lib/utils";

export interface RegionMultiSelectInputProps {
  value: RegionSelection[];
  onChange: (next: RegionSelection[]) => void;
  /** Restrict selectable region kinds. Default: ["city","county","zip"] */
  allowedKinds?: RegionSelection["kind"][];
  /** If false, only a single selection is kept (replaced on new select). */
  multi?: boolean;
  placeholder?: string;
  /** Show selected chips rendered inside the input container (token style). */
  showInlineChips?: boolean;
  /** Additionally render chips in a row above the input (as per request). */
  showChipsAbove?: boolean;
  /** Optional left element (icon, image, or any React node). Pass null to hide default. */
  leftElement?: React.ReactNode;
  /** Optional right element (icon, image, or any React node). Pass null to hide default. */
  rightElement?: React.ReactNode;
  /** Whether to show a small separator after the left element. Default: true if element exists */
  showLeftSeparator?: boolean;
  /** Whether to show a small separator before the right element. Default: true if element exists */
  showRightSeparator?: boolean;
  /** For single-select (multi=false), control showing "Search again" after one selection. Default: true. */
  showSearchAgainOnSingle?: boolean;
  className?: string; // wrapper
  disabled?: boolean;
}

interface SuggestionItem {
  description: string;
  place_id: string;
  rawTypes: string[];
}

// Map google place types -> our kind inference priority order
function inferKindFromTypes(types: string[]): RegionSelection["kind"] | null {
  if (!types) return null;
  // Prefer city over zip when both present (observed in some TN predictions)
  if (types.includes("locality") || types.includes("sublocality_level_1"))
    return "city";
  if (types.includes("administrative_area_level_2")) return "county";
  if (types.includes("postal_code")) return "zip";
  return null;
}

// Enhanced region builder to prefer city over zip when both exist in place details.
function buildRegionWithPreference(
  place: any,
  allowedKinds: RegionSelection["kind"][],
  preferCityOverZip = true,
): RegionSelection | null {
  if (!place) return null;
  const comps: Record<string, string> = {};
  for (const c of place.address_components || []) {
    for (const t of c.types) {
      if (!comps[t]) comps[t] = c.long_name;
      if (!comps[`${t}:short`]) comps[`${t}:short`] = c.short_name;
    }
  }
  if (comps["street_number"]) return null;
  const state =
    comps["administrative_area_level_1:short"] ||
    comps["administrative_area_level_1"];
  if (!state) return null;
  const city = comps["locality"] || comps["sublocality_level_1"];
  const postalCode = comps["postal_code"];
  const countyLong = comps["administrative_area_level_2"];

  const hasCity = !!city;
  const hasZip = !!postalCode;
  const hasCounty = !!countyLong;

  if (preferCityOverZip && hasCity && allowedKinds.includes("city")) {
    return {
      kind: "city",
      label: `${city}, ${state}`,
      city,
      state,
      county: countyLong || undefined,
      postalCode: hasZip ? postalCode : undefined,
      lat: place.geometry?.location?.lat?.(),
      lng: place.geometry?.location?.lng?.(),
    };
  }
  if (hasZip && allowedKinds.includes("zip")) {
    return {
      kind: "zip",
      label: `${postalCode}, ${state}`,
      city: hasCity ? city : undefined,
      state,
      county: countyLong || undefined,
      postalCode,
      lat: place.geometry?.location?.lat?.(),
      lng: place.geometry?.location?.lng?.(),
    };
  }
  if (hasCounty && allowedKinds.includes("county")) {
    const countyName = /county/i.test(countyLong)
      ? countyLong.replace(/County/i, "").trim()
      : countyLong;
    return {
      kind: "county",
      label: `${countyName} County, ${state}`,
      city: hasCity ? city : undefined,
      state,
      county: countyLong,
      postalCode: hasZip ? postalCode : undefined,
      lat: place.geometry?.location?.lat?.(),
      lng: place.geometry?.location?.lng?.(),
    };
  }

  const base = baseBuildRegion(place);
  if (base && allowedKinds.includes(base.kind)) return base;
  return null;
}

export const RegionMultiSelectInput: React.FC<RegionMultiSelectInputProps> = ({
  value,
  onChange,
  allowedKinds = ["city", "county", "zip"],
  multi = true,
  placeholder = "Select City",
  showInlineChips = true,
  showChipsAbove = false,
  leftElement,
  rightElement,
  showLeftSeparator,
  showRightSeparator,
  showSearchAgainOnSingle = true,
  className,
  disabled,
}) => {
  const apiKey = (import.meta as any).env.VITE_GOOGLE_MAPS_API_KEY as
    | string
    | undefined;
  const mapsReady = useGoogleMaps(apiKey);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [query, setQuery] = React.useState("");
  const [suggestions, setSuggestions] = React.useState<SuggestionItem[]>([]);
  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const [error, setError] = React.useState<string | null>(null);

  // Fetch place predictions as user types
  React.useEffect(() => {
    const q = query.trim();
    if (!q) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    if (
      !mapsReady ||
      !(window as any).google?.maps?.places?.AutocompleteService
    )
      return;
    const svc = new (window as any).google.maps.places.AutocompleteService();
    svc.getPlacePredictions(
      {
        input: q,
        types: ["(regions)"],
        componentRestrictions: { country: "us" },
      },
      (preds: any[], status: string) => {
        if (status !== "OK" || !preds) {
          setSuggestions([]);
          setOpen(false);
          return;
        }
        const filtered = preds
          .filter((p) => {
            const k = inferKindFromTypes(p.types || []);
            return k && allowedKinds.includes(k);
          })
          .slice(0, 8)
          .map((p) => ({
            description: (p.description as string).replace(/, USA$/i, ""),
            place_id: p.place_id,
            rawTypes: p.types || [],
          }));
        setSuggestions(filtered);
        setActiveIndex(-1);
        setOpen(filtered.length > 0);
      },
    );
  }, [query, mapsReady, allowedKinds]);

  const commitRegion = (region: RegionSelection) => {
    if (!allowedKinds.includes(region.kind)) return; // safety
    if (value.some((v) => v.label === region.label)) {
      // duplicate
      setQuery("");
      setSuggestions([]);
      setOpen(false);
      return;
    }
    const next = multi ? [...value, region] : [region];
    onChange(next);
    setQuery("");
    setSuggestions([]);
    setOpen(false);
    setError(null);
    // refocus for subsequent search
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const selectSuggestion = (idx: number) => {
    const item = suggestions[idx];
    if (!item || !mapsReady) return;
    const svc = new (window as any).google.maps.places.PlacesService(
      document.createElement("div"),
    );
    svc.getDetails(
      {
        placeId: item.place_id,
        fields: [
          "address_components",
          "geometry",
          "types",
          "formatted_address",
        ],
      },
      (place: any, status: string) => {
        if (status !== "OK") return;
        const region = buildRegionWithPreference(place, allowedKinds, true);
        if (region) {
          commitRegion(region);
        }
      },
    );
  };

  // Manual entry fallback similar to useRegionAutocomplete (simplified)
  const handleManualCommit = () => {
    const val = query.trim();
    if (!val) return;
    if (!mapsReady) return;
    // zip
    if (/^\d{5}$/.test(val) && allowedKinds.includes("zip")) {
      const geocoder = new (window as any).google.maps.Geocoder();
      geocoder.geocode({ address: val }, (results: any, status: string) => {
        if (status === "OK" && results?.[0]) {
          const region = buildRegionWithPreference(
            results[0],
            allowedKinds,
            true,
          );
          if (region?.kind === "zip") commitRegion(region);
          else setError("Zip not found");
        } else setError("Zip not found");
      });
      return;
    }
    // City, ST
    const cityState = /^([^,]+),\s*([A-Za-z]{2})$/.exec(val);
    if (cityState && allowedKinds.includes("city")) {
      const [, city, st] = cityState;
      const geocoder = new (window as any).google.maps.Geocoder();
      geocoder.geocode(
        { address: `${city}, ${st}` },
        (results: any, status: string) => {
          if (status === "OK" && results?.[0]) {
            let region = buildRegionWithPreference(
              results[0],
              allowedKinds,
              true,
            );
            if (!region && allowedKinds.includes("city")) {
              // Force attempt focusing only on city kind if mixed signal produced zip.
              region = buildRegionWithPreference(results[0], ["city"], true);
            }
            if (region?.kind === "city") commitRegion(region);
            else setError("City not found");
          } else setError("City not found");
        },
      );
      return;
    }
    // County, ST
    const countyState = /^([^,]+)\s+County,\s*([A-Za-z]{2})$/.exec(val);
    if (countyState && allowedKinds.includes("county")) {
      const [, county, st] = countyState;
      const geocoder = new (window as any).google.maps.Geocoder();
      geocoder.geocode(
        { address: `${county} County, ${st}` },
        (results: any, status: string) => {
          if (status === "OK" && results?.[0]) {
            const region = buildRegionWithPreference(
              results[0],
              allowedKinds,
              true,
            );
            if (region?.kind === "county") commitRegion(region);
            else setError("County not found");
          } else setError("County not found");
        },
      );
      return;
    }
    setError("Enter valid region (City, ST / County County, ST / 5-digit zip)");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (activeIndex >= 0) {
        e.preventDefault();
        selectSuggestion(activeIndex);
        return;
      }
      e.preventDefault();
      handleManualCommit();
    } else if (e.key === "ArrowDown" && suggestions.length) {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp" && suggestions.length) {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Backspace" && query === "" && value.length && multi) {
      // remove last chip
      onChange(value.slice(0, value.length - 1));
    }
  };

  // Close suggestions on outside click
  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const removeChip = (label: string) => {
    onChange(value.filter((v) => v.label !== label));
  };

  const wrapperClasses = cn(
    "border-input bg-popover ring-offset-background w-full rounded-md border text-sm",
    "focus-within:ring-ring focus-within:ring-2 focus-within:ring-offset-2",
    "flex flex-wrap gap-1 items-center px-2 py-1 min-h-10", // token style
    disabled && "opacity-50 cursor-not-allowed",
  );

  // Determine effective adornments (allow users to pass undefined to keep default, null to hide)
  const effectiveLeft =
    leftElement === undefined ? (
      <MapPin className="text-destructive h-5 w-5 shrink-0" />
    ) : (
      leftElement
    );
  const effectiveRight =
    rightElement === undefined ? (
      <Search className="text-muted-foreground h-5 w-5 shrink-0" />
    ) : (
      rightElement
    );

  const shouldShowLeftSep = !!effectiveLeft && (showLeftSeparator ?? true);
  const shouldShowRightSep = !!effectiveRight && (showRightSeparator ?? true);

  const effectivePlaceholder = (() => {
    if (value.length === 0) return placeholder;
    if (multi) return "Search again";
    return showSearchAgainOnSingle ? "Search again" : "";
  })();

  return (
    <div
      className={cn("flex w-full flex-col gap-2", className)}
      ref={containerRef}
    >
      {showChipsAbove && value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((r) => (
            <div
              key={r.label}
              className="bg-accent text-accent-foreground inline-flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span className="max-w-[140px] truncate">{r.label}</span>
              <button
                type="button"
                onClick={() => removeChip(r.label)}
                className="hover:bg-background/40 rounded p-0.5"
                aria-label={`Remove ${r.label}`}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div
        className={wrapperClasses}
        onClick={() => inputRef.current?.focus()}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        {effectiveLeft && (
          <div className="text-muted-foreground flex h-8 items-center pr-1 pl-1">
            {effectiveLeft}
          </div>
        )}
        {effectiveLeft && shouldShowLeftSep && (
          <div className="bg-border mx-1 h-5 w-px" />
        )}

        {showInlineChips &&
          value.map((r) => (
            <div
              key={r.label + "_inline"}
              className="bg-accent text-accent-foreground inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-xs"
            >
              <span className="max-w-[100px] truncate">{r.label}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeChip(r.label);
                }}
                className="hover:bg-background/40 rounded p-0.5"
                aria-label={`Remove ${r.label}`}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setError(null);
          }}
          onKeyDown={onKeyDown}
          onFocus={() => suggestions.length && setOpen(true)}
          placeholder={effectivePlaceholder}
          disabled={disabled || !mapsReady}
          className="placeholder:text-muted-foreground min-w-[140px] flex-1 border-0 bg-transparent text-sm outline-none focus:ring-0"
        />
        {effectiveRight && shouldShowRightSep && (
          <div className="bg-border mx-1 h-5 w-px" />
        )}
        {effectiveRight && (
          <div className="text-muted-foreground flex h-8 items-center pr-1 pl-1">
            {effectiveRight}
          </div>
        )}
      </div>
      {!mapsReady && (
        <p className="text-muted-foreground text-xs">Loading maps…</p>
      )}
      {error && (
        <p className="text-destructive text-xs" role="alert">
          {error}
        </p>
      )}
      {open && suggestions.length > 0 && (
        <ul
          className="fixed z-50 mt-1 max-h-72 w-[var(--region-width,300px)] overflow-y-auto rounded-md border bg-white shadow-md"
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
          role="listbox"
        >
          {suggestions.map((s, i) => (
            <li
              key={s.place_id}
              onMouseEnter={() => setActiveIndex(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                selectSuggestion(i);
              }}
              className={cn(
                "flex cursor-pointer items-center gap-2 px-3 py-2 text-sm",
                i === activeIndex ? "bg-accent" : "hover:bg-accent/60",
              )}
              role="option"
              aria-selected={i === activeIndex}
            >
              <MapPin className="text-destructive h-4 w-4" />
              <span>{s.description}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

RegionMultiSelectInput.displayName = "RegionMultiSelectInput";

export default RegionMultiSelectInput;
