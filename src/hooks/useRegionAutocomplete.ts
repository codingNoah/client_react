import { useEffect, useRef } from "react";

export interface RegionSelection {
  kind: "zip" | "city" | "county";
  label: string; // Display label (e.g. "Dallas, TX" / "Maricopa County, AZ" / "75201, TX")
  city?: string;
  state?: string;
  county?: string;
  postalCode?: string;
  lat?: number;
  lng?: number;
}

interface Options {
  country?: string; // ISO 3166-1 alpha-2
  onRegion: (region: RegionSelection) => void;
  onInvalid?: (reason: string) => void;
  disableNative?: boolean; // skip attaching Google Autocomplete widget
}

export function buildRegion(place: any): RegionSelection | null {
  if (!place) return null;
  const comps: Record<string, string> = {};
  for (const c of place.address_components || []) {
    for (const t of c.types) {
      // store both long & short for state/county/city
      if (!comps[t]) comps[t] = c.long_name;
      if (!comps[`${t}:short`]) comps[`${t}:short`] = c.short_name;
    }
  }
  // Reject only if a street number present (full address). Allow route alone so city/county/zip still pass.
  if (comps["street_number"]) return null;

  const state =
    comps["administrative_area_level_1:short"] ||
    comps["administrative_area_level_1"]; // prefer short code (TX, CA)
  const countyLong = comps["administrative_area_level_2"];
  const city = comps["locality"] || comps["sublocality_level_1"];
  const postalCode = comps["postal_code"];

  if (!state) return null; // require state abbreviation

  let kind: RegionSelection["kind"] | null = null;
  let label = "";
  if (postalCode) {
    kind = "zip";
    label = `${postalCode}, ${state}`;
  } else if (city) {
    kind = "city";
    label = `${city}, ${state}`;
  } else if (countyLong) {
    kind = "county";
    // Ensure single 'County' suffix
    const countyName = /county/i.test(countyLong)
      ? countyLong.replace(/County/i, "").trim()
      : countyLong;
    label = `${countyName} County, ${state}`;
  } else {
    return null;
  }

  return {
    kind,
    label,
    city: city || undefined,
    state,
    county: countyLong || undefined,
    postalCode: postalCode || undefined,
    lat: place.geometry?.location?.lat?.(),
    lng: place.geometry?.location?.lng?.(),
  };
}

export function useRegionAutocomplete(
  inputRef: React.RefObject<HTMLInputElement>,
  opts: Options,
) {
  const autocompleteRef = useRef<any>(null);

  useEffect(() => {
    if (!inputRef.current || !(window as any).google?.maps?.places) return;
    if (autocompleteRef.current || opts.disableNative) return;

    // Use broad geocode results; we'll filter to city/county/zip.
    autocompleteRef.current = new (
      window as any
    ).google.maps.places.Autocomplete(inputRef.current, {
      types: ["geocode"],
      componentRestrictions: opts.country
        ? { country: opts.country }
        : undefined,
      fields: ["address_components", "geometry", "types", "formatted_address"],
    });

    autocompleteRef.current.addListener("place_changed", () => {
      const place = autocompleteRef.current?.getPlace();
      const region = buildRegion(place);
      if (!region) {
        opts.onInvalid?.("Select a US city, county or zip code.");
        return;
      }
      opts.onRegion(region);
    });
  }, [inputRef, opts.country, opts]);

  // Handle manual input (Enter key) for 5-digit zip or "City, ST" pattern.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      const value = el.value.trim();
      if (!value) return;

      // Simple 5-digit zip
      if (/^\d{5}$/.test(value)) {
        const geocoder = new (window as any).google.maps.Geocoder();
        geocoder.geocode({ address: value }, (results: any, status: string) => {
          if (status === "OK" && results?.[0]) {
            const region = buildRegion(results[0]);
            if (region && region.kind === "zip") {
              opts.onRegion(region);
              return;
            }
          }
          opts.onInvalid?.("Zip code not found.");
        });
        return;
      }

      // City, ST pattern
      const cityStateMatch = /^([^,]+),\s*([A-Za-z]{2})$/.exec(value);
      if (cityStateMatch) {
        const [, city, st] = cityStateMatch;
        const geocoder = new (window as any).google.maps.Geocoder();
        geocoder.geocode(
          { address: `${city}, ${st}` },
          (results: any, status: string) => {
            if (status === "OK" && results?.[0]) {
              const region = buildRegion(results[0]);
              if (region && region.kind === "city") {
                opts.onRegion(region);
                return;
              }
            }
            opts.onInvalid?.("City/state not found.");
          },
        );
        return;
      }

      // County, ST pattern (e.g. "Maricopa County, AZ")
      const countyStateMatch = /^([^,]+)\s+County,\s*([A-Za-z]{2})$/.exec(
        value,
      );
      if (countyStateMatch) {
        const [, county, st] = countyStateMatch;
        const geocoder = new (window as any).google.maps.Geocoder();
        geocoder.geocode(
          { address: `${county} County, ${st}` },
          (results: any, status: string) => {
            if (status === "OK" && results?.[0]) {
              const region = buildRegion(results[0]);
              if (region && region.kind === "county") {
                opts.onRegion(region);
                return;
              }
            }
            opts.onInvalid?.("County/state not found.");
          },
        );
        return;
      }

      opts.onInvalid?.("Enter a US city, county or 5-digit zip.");
    };

    el.addEventListener("keydown", handleKeyDown);
    return () => el.removeEventListener("keydown", handleKeyDown);
  }, [inputRef, opts]);
}
