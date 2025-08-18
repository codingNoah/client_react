import { useEffect, useState } from "react";

let loadingPromise: Promise<void> | null = null;

export function useGoogleMaps(apiKey: string | undefined) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!apiKey) return;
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
        script.onerror = () => reject();
        document.head.appendChild(script);
      });
    }
    loadingPromise.then(() => setReady(true)).catch(() => {});
  }, [apiKey]);
  return ready;
}
