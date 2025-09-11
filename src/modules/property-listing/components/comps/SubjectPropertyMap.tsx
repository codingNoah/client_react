import React, { useEffect, useRef, useState } from 'react';
import { usePropertyData } from '../../context/usePropertyData';
import { getSubjectPropertyCoordinates } from '../../lib/subjectPropertyCoordinates';
import type { ExtendedComp } from '../../lib/propertyDetailType';

interface SubjectPropertyMapProps {
  comps: ExtendedComp[];
  className?: string;
}

const SubjectPropertyMap: React.FC<SubjectPropertyMapProps> = ({ 
  comps, 
  className = "h-32" 
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { data: propertyData } = usePropertyData();

  // Function to create custom marker icon
  const createMarkerIcon = (isSubject: boolean, label?: string): google.maps.Icon => {
    const color = isSubject ? '#d9534f' : '#4285F4'; // Red for subject, blue for comps
    const iconLabel = isSubject ? 'S' : (label || 'C');
    
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24">
        <path fill="${color}" stroke="#000000" stroke-width="0.5" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
        <text x="12" y="14" font-family="Arial" font-size="10" font-weight="bold" 
              fill="white" text-anchor="middle" dominant-baseline="middle">${iconLabel}</text>
      </svg>
    `;
    
    return {
      url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
      anchor: new google.maps.Point(12, 24),
      scaledSize: new google.maps.Size(40, 40)
    };
  };

  const initializeMap = async () => {
    if (!mapRef.current || !propertyData) {
      setError("Map container or property data not available");
      setIsLoading(false);
      return;
    }

    try {
      // Get subject property coordinates
      const subjectCoords = await getSubjectPropertyCoordinates(propertyData);
      
      if (!subjectCoords) {
        setError("Subject property coordinates not available");
        setIsLoading(false);
        return;
      }

      // Initialize map centered on subject property
      const map = new google.maps.Map(mapRef.current, {
        center: { lat: subjectCoords.latitude, lng: subjectCoords.longitude },
        zoom: 13,
        mapTypeId: google.maps.MapTypeId.ROADMAP,
        disableDefaultUI: true,
        zoomControl: false,
        mapTypeControl: false,
        scaleControl: false,
        streetViewControl: false,
        rotateControl: false,
        fullscreenControl: false,
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }]
          }
        ]
      });

      mapInstanceRef.current = map;

      // Clear existing markers
      markersRef.current.forEach(marker => marker.setMap(null));
      markersRef.current = [];

      const bounds = new google.maps.LatLngBounds();
      let hasValidMarkers = false;

      // Add subject property marker
      const subjectMarker = new google.maps.Marker({
        position: { lat: subjectCoords.latitude, lng: subjectCoords.longitude },
        map: map,
        icon: createMarkerIcon(true, 'S'),
        title: 'Subject Property',
        zIndex: 1000 // Keep subject marker on top
      });

      markersRef.current.push(subjectMarker);
      bounds.extend({ lat: subjectCoords.latitude, lng: subjectCoords.longitude });
      hasValidMarkers = true;

      // Add comp markers
      comps.forEach((comp, index) => {
        if (comp.latitude && comp.longitude) {
          const compMarker = new google.maps.Marker({
            position: { lat: comp.latitude, lng: comp.longitude },
            map: map,
            icon: createMarkerIcon(false, `${index + 1}`),
            title: `Comp ${index + 1}: ${comp.address}`,
            zIndex: 100
          });

          markersRef.current.push(compMarker);
          bounds.extend({ lat: comp.latitude, lng: comp.longitude });
          hasValidMarkers = true;
        }
      });

      // Fit map to show all markers
      if (hasValidMarkers && markersRef.current.length > 1) {
        map.fitBounds(bounds, { padding: 20 });
      } else if (markersRef.current.length === 1) {
        // Only subject property, center on it with closer zoom
        map.setCenter({ lat: subjectCoords.latitude, lng: subjectCoords.longitude });
        map.setZoom(15);
      }

      setIsLoading(false);

    } catch (err) {
      console.error('Error initializing subject property map:', err);
      setError("Failed to initialize map");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Wait for Google Maps API to be available
    const checkGoogleMaps = () => {
      if (window.google && window.google.maps) {
        initializeMap();
      } else {
        // Retry after a short delay
        setTimeout(checkGoogleMaps, 100);
      }
    };

    checkGoogleMaps();

    // Cleanup function
    return () => {
      markersRef.current.forEach(marker => marker.setMap(null));
      markersRef.current = [];
      if (mapInstanceRef.current) {
        mapInstanceRef.current = null;
      }
    };
  }, [comps, propertyData]);

  if (error) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-100 rounded-lg`}>
        <div className="text-gray-500 text-xs text-center">
          <div>Map unavailable</div>
          <div className="text-xs">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className} overflow-hidden rounded-lg`}>
      {isLoading && (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center z-10">
          <div className="text-gray-500 text-xs">Loading map...</div>
        </div>
      )}
      <div 
        ref={mapRef} 
        className="w-full h-full"
        style={{ minHeight: '128px' }}
      />
    </div>
  );
};

export default SubjectPropertyMap;
