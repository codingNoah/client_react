import { useContext } from "react";
import { PropertyDataContext } from "./PropertyDataContext";

export function usePropertyData() {
  const ctx = useContext(PropertyDataContext);
  if (!ctx)
    throw new Error(
      "usePropertyData must be used within <PropertyDataProvider>",
    );
  return ctx;
}
