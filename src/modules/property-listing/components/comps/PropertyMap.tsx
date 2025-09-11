import React, { useEffect, useRef, useState } from 'react';
import { usePropertyData } from '../../context/usePropertyData';
import { getSubjectPropertyCoordinates } from '../../lib/subjectPropertyCoordinates';

interface PropertyMapProps {
  compLatitude: number;
  compLongitude: number;
  className?: string;
}

const PropertyMap: React.FC<PropertyMapProps> = ({ 
  compLatitude, 
  compLongitude, 
  className = "h-32" 
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { data: propertyData } = usePropertyData();

  // Function to create pin SVG without inner dot
  const createPinSVG = (letter: string, fillColor: string): string => {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24">
        <!-- Pin shape without inner dot -->
        <path fill="${fillColor}" stroke="#000000" stroke-width="0.5" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
        <!-- Letter label -->
        <text x="12" y="14" font-family="Arial" font-size="10" font-weight="bold" 
              fill="white" text-anchor="middle" dominant-baseline="middle">${letter}</text>
      </svg>
    `;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  };

  const initializeMap = async () => {
    if (!mapRef.current || !propertyData) {
      setError("Map container or property data not available");
      setIsLoading(false);
      return;
    }

    try {
      // Get subject property coordinates using the same logic as API requests
      const subjectCoords = await getSubjectPropertyCoordinates(propertyData);
      
      if (!subjectCoords) {
        setError("Subject property coordinates not available");
        setIsLoading(false);
        return;
      }

      const start = { lat: subjectCoords.latitude, lng: subjectCoords.longitude };
      const end = { lat: compLatitude, lng: compLongitude };
      const center = { 
        lat: (start.lat + end.lat) / 2, 
        lng: (start.lng + end.lng) / 2 
      };

      // Initialize map
      const map = new google.maps.Map(mapRef.current, {
        center: center,
        zoom: 17,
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

      // Initialize directions service
      const directionsService = new google.maps.DirectionsService();
      const directionsRenderer = new google.maps.DirectionsRenderer({
        map: map,
        preserveViewport: true,
        suppressMarkers: true,
        polylineOptions: {
          strokeColor: '#4285F4',
          strokeWeight: 3,
          strokeOpacity: 0.8
        }
      });

      directionsRendererRef.current = directionsRenderer;

      // Create custom pin markers
      const startMarker = new google.maps.Marker({
        position: start,
        map: map,
        icon: {
          url: createPinSVG('S', '#FF0000'),
          anchor: new google.maps.Point(12, 24),
          scaledSize: new google.maps.Size(40, 40)
        },
        title: 'Subject Property'
      });

      const endMarker = new google.maps.Marker({
        position: end,
        map: map,
        icon: {
          url: createPinSVG('C', '#4285F4'),
          anchor: new google.maps.Point(12, 24),
          scaledSize: new google.maps.Size(40, 40)
        },
        title: 'Comp Property'
      });

      // Set bounds to fit both markers
      const bounds = new google.maps.LatLngBounds();
      bounds.extend(start);
      bounds.extend(end);
      map.fitBounds(bounds, { padding: 20 });

      // Get and render directions
      const request = {
        origin: start,
        destination: end,
        travelMode: google.maps.TravelMode.WALKING
      };

      directionsService.route(request, (result, status) => {
        if (status === 'OK' && result) {
          directionsRenderer.setDirections(result);
        } else {
          console.error('Directions request failed due to ' + status);
          // Fallback: just show markers without route
        }
        setIsLoading(false);
      });

    } catch (err) {
      console.error('Error initializing map:', err);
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
      if (directionsRendererRef.current) {
        directionsRendererRef.current.setMap(null);
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current = null;
      }
    };
  }, [compLatitude, compLongitude, propertyData]);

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

export default PropertyMap;
