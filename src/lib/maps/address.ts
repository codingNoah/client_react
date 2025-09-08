// Types for google maps will come from @types/google.maps dev dependency.

export interface ParsedAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  latitude: number;
  longitude: number;
  isValid: boolean;
  raw: string;
}

// Use any to avoid build break if types not yet loaded at runtime; runtime guards still applied.
export function parsePlace(place: any): ParsedAddress | null {
  if (!place?.address_components || !place.geometry?.location) return null;
  const comps: any[] = place.address_components;
  const find = (t: string) =>
    comps.find((c: any) => c.types.includes(t))?.long_name || "";
  const streetNumber = find("street_number");
  const route = find("route");
  const city =
    find("locality") ||
    find("sublocality") ||
    find("administrative_area_level_2");
  const state =
    comps
      .find((c: any) => c.types.includes("administrative_area_level_1"))
      ?.short_name?.toUpperCase() || "";
  const countryShort =
    comps.find((c: any) => c.types.includes("country"))?.short_name || "";
  if (countryShort !== "US") return null; // enforce US only
  let zip = find("postal_code");
  if (zip && zip.length < 5 && /^\d+$/.test(zip)) zip = zip.padStart(5, "0");
  const types = place.types || [];
  const validType = types.some((t: any) =>
    ["street_address", "premise"].includes(t),
  );
  const isValid =
    !!streetNumber && !!route && validType && countryShort === "US";
  return {
    street: streetNumber && route ? `${streetNumber} ${route}` : "",
    city,
    state,
    zipCode: zip,
    latitude: place.geometry.location.lat(),
    longitude: place.geometry.location.lng(),
    isValid,
    raw: place.formatted_address || "",
  };
}

export function buildLocationString(p: ParsedAddress) {
  return `${p.street}, ${p.city}, ${p.state} ${p.zipCode}`.trim();
}
