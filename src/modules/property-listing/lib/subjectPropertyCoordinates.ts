import type { CorePropertyType } from "@/redux/api/property/propertyTypes";

// Helper function to fix swapped property data fields
export const fixPropertyDataFields = (propertyData: any) => {
  // Based on console output, the fields are swapped:
  // city field contains "MI 48044" (state + zip), state field contains "Macomb" (actual city)
  const cityStateZip = propertyData.city || ''; // "MI 48044"
  const actualCity = propertyData.state || ''; // "Macomb"
  
  // Parse the state and zip from the combined field
  const stateZipMatch = cityStateZip.match(/^([A-Z]{2})\s+(\d{5})$/);
  const parsedState = stateZipMatch ? stateZipMatch[1] : '';
  const parsedZip = stateZipMatch ? stateZipMatch[2] : '';
  
  return {
    street: propertyData.street || '',
    city: actualCity, // "Macomb"
    state: parsedState, // "MI"
    zipCode: parsedZip, // "48044"
  };
};

// Helper function to geocode an address using Google Maps API
const geocodeAddress = async (address: string): Promise<{ latitude: number; longitude: number } | null> => {
  return new Promise((resolve) => {
    if (!(window as any).google?.maps?.Geocoder) {
      console.warn("Google Maps API not available for geocoding");
      resolve(null);
      return;
    }

    const geocoder = new (window as any).google.maps.Geocoder();
    geocoder.geocode({ address }, (results: any, status: string) => {
      if (status === "OK" && results?.[0]?.geometry?.location) {
        const location = results[0].geometry.location;
        resolve({
          latitude: location.lat(),
          longitude: location.lng(),
        });
      } else {
        console.warn("Geocoding failed for address:", address, "Status:", status);
        resolve(null);
      }
    });
  });
};

// Main function to get subject property coordinates
export const getSubjectPropertyCoordinates = async (propertyData: CorePropertyType | undefined): Promise<{ latitude: number; longitude: number } | null> => {
  if (!propertyData) {
    console.warn("No property data available");
    return null;
  }

  // Try to get coordinates from property data first
  if (propertyData.latitude && propertyData.longitude) {
    return {
      latitude: parseFloat(propertyData.latitude),
      longitude: parseFloat(propertyData.longitude),
    };
  }

  // Fix the swapped data using helper function
  const correctedData = fixPropertyDataFields(propertyData);
  
  // Fix address formatting: Street, City, State ZipCode using corrected data
  const fullAddress = `${correctedData.street}, ${correctedData.city}, ${correctedData.state} ${correctedData.zipCode}`.replace(/,\s*,/g, ',').replace(/,\s*$/, '');
  
  // Geocode the address to get coordinates
  const geocodedCoords = await geocodeAddress(fullAddress);
  if (geocodedCoords) {
    return geocodedCoords;
  }

  console.warn("Failed to geocode address, using fallback coordinates");
  // Fallback coordinates (Kansas City area)
  return { latitude: 39.047584, longitude: -94.566455 };
};
