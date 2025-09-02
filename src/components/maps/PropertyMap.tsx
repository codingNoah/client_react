import React, { useEffect, useRef } from "react";
import { useGoogleMapsApi } from "@/context/useGoogleMapsApi";

export interface PropertyMapProps {
  lat?: number;
  lng?: number;
  zoom?: number;
  disableDefaultMarker?: boolean;
  onMapReady?: (map: google.maps.Map) => void;
  onClick?: (ev: google.maps.MapMouseEvent, map: google.maps.Map) => void;
  options?: google.maps.MapOptions; // Additional map options override
  className?: string;
}

export const PropertyMap: React.FC<PropertyMapProps> = ({
  lat,
  lng,
  zoom = 17,
  disableDefaultMarker,
  onMapReady,
  onClick,
  options,
  className = "h-full w-full rounded-lg",
}) => {
  const { ready } = useGoogleMapsApi();
  const divRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const latestHandlers = useRef({ onClick });
  latestHandlers.current.onClick = onClick; // keep reference updated

  // Initialize map once ready
  useEffect(() => {
    if (!ready || !divRef.current || mapRef.current) return;
    if (!(window as any).google?.maps) return;
    const center = { lat: lat ?? 40.719074, lng: lng ?? -74.050552 };
    mapRef.current = new (window as any).google.maps.Map(divRef.current, {
      center,
      zoom,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      ...options,
    });
    if (!disableDefaultMarker) {
      markerRef.current = new (window as any).google.maps.Marker({
        map: mapRef.current,
        position: center,
      });
    }
    if (onMapReady && mapRef.current) onMapReady(mapRef.current);
    if (mapRef.current) {
      mapRef.current.addListener("click", (ev: google.maps.MapMouseEvent) => {
        latestHandlers.current.onClick?.(ev, mapRef.current!);
      });
    }
    // We intentionally exclude many deps to avoid re-initializing the Map instance.
    // Props that change after init are handled in separate effects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Update center / marker when coords change
  useEffect(() => {
    if (!mapRef.current) return;
    if (lat != null && lng != null) {
      const pos = { lat, lng };
      mapRef.current.setCenter(pos);
      if (markerRef.current) markerRef.current.setPosition(pos);
    }
  }, [lat, lng]);

  // Update zoom if prop changes
  useEffect(() => {
    if (mapRef.current && zoom) mapRef.current.setZoom(zoom);
  }, [zoom]);

  return <div ref={divRef} className={className} />;
};
