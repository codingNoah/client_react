import { useEffect, useRef } from "react";
import { parsePlace } from "@/lib/maps/address";
import type { ParsedAddress } from "@/lib/maps/address";

interface Options {
  country?: string;
  onAddress: (parsed: ParsedAddress) => void;
  onInvalid?: (reason: string) => void;
}

export function usePlacesAutocomplete(
  inputRef: React.RefObject<HTMLInputElement>,
  opts: Options,
) {
  const autocompleteRef = useRef<any>(null);

  useEffect(() => {
    if (!inputRef.current || !(window as any).google?.maps?.places) return;
    if (autocompleteRef.current) return;
    autocompleteRef.current = new (
      window as any
    ).google.maps.places.Autocomplete(inputRef.current, {
      types: ["address"],
      componentRestrictions: opts.country
        ? { country: opts.country }
        : undefined,
      fields: ["address_components", "geometry", "types", "formatted_address"],
    });
    autocompleteRef.current.addListener("place_changed", () => {
      const place = autocompleteRef.current?.getPlace();
      if (!place) return;
      const parsed = parsePlace(place);
      if (!parsed || !parsed.isValid) {
        opts.onInvalid?.("Enter a valid US street address.");
        return;
      }
      opts.onAddress(parsed);
    });
  }, [inputRef, opts.country, opts]);

  // Paste fallback geocode
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const handler = () => {
      setTimeout(() => {
        const value = el.value.trim();
        if (!value) return;
        if (autocompleteRef.current?.getPlace()?.formatted_address === value)
          return;
        const geocoder = new (window as any).google.maps.Geocoder();
        geocoder.geocode({ address: value }, (results: any, status: string) => {
          if (status === "OK" && results?.[0]) {
            const parsed = parsePlace(results[0]);
            if (parsed && parsed.isValid) opts.onAddress(parsed);
            else opts.onInvalid?.("Enter a valid US street address.");
          } else {
            opts.onInvalid?.("Address not found.");
          }
        });
      }, 80);
    };
    el.addEventListener("paste", handler as any);
    return () => el.removeEventListener("paste", handler as any);
  }, [inputRef, opts]);
}
