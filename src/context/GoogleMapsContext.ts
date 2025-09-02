import { createContext } from "react";

export interface GoogleMapsContextValue {
  ready: boolean;
  apiKey?: string;
  error?: Error;
  google: typeof window.google | undefined;
}

export const GoogleMapsContext = createContext<
  GoogleMapsContextValue | undefined
>(undefined);
