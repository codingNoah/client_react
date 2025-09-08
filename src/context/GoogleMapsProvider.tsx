import React, { useEffect, useRef, useState } from "react";
import { GoogleMapsContext } from "./GoogleMapsContext";

let loadingPromise: Promise<void> | null = null;

export const GoogleMapsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const apiKey = (import.meta as any).env.VITE_GOOGLE_MAPS_API_KEY as
    | string
    | undefined;
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<Error | undefined>();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!apiKey) return; // consumer can decide how to show missing key
    if ((window as any).google?.maps?.places) {
      setReady(true);
      return;
    }
    if (!loadingPromise) {
      loadingPromise = new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load Google Maps"));
        document.head.appendChild(script);
      });
    }
    loadingPromise
      .then(() => {
        if (mountedRef.current) setReady(true);
      })
      .catch((err) => {
        if (mountedRef.current)
          setError(
            err instanceof Error ? err : new Error("Google Maps load error"),
          );
      });
  }, [apiKey]);

  return (
    <GoogleMapsContext.Provider
      value={{ ready, apiKey, error, google: (window as any).google }}
    >
      {children}
    </GoogleMapsContext.Provider>
  );
};

// Hook moved to separate file to satisfy fast refresh constraints.
