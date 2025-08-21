import React, { useEffect, useRef } from "react";

interface Props {
  lat?: number;
  lng?: number;
}

export const PropertyMap: React.FC<Props> = ({ lat, lng }) => {
  const divRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    if (!divRef.current || !(window as any).google?.maps) return;
    if (!mapRef.current) {
      mapRef.current = new (window as any).google.maps.Map(divRef.current, {
        center: { lat: lat ?? 40.719074, lng: lng ?? -74.050552 },
        zoom: 17,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });
      markerRef.current = new (window as any).google.maps.Marker({
        map: mapRef.current,
      });
    }
    if (lat && lng && mapRef.current && markerRef.current) {
      const pos = { lat, lng };
      mapRef.current.setCenter(pos);
      markerRef.current.setPosition(pos);
    }
  }, [lat, lng]);

  return <div ref={divRef} className="h-full w-full rounded-lg" />;
};
