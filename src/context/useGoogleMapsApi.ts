import { useContext } from "react";
import { GoogleMapsContext } from "./GoogleMapsContext";

export function useGoogleMapsApi() {
  const ctx = useContext(GoogleMapsContext);
  if (!ctx)
    throw new Error("useGoogleMapsApi must be used within GoogleMapsProvider");
  return ctx;
}
