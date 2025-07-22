import React from 'react';

interface PropertyDetailsProps {
  property: {
    id: string;
    address: string;
    image: string;
    beds: number;
    baths: number;
    sqft: number;
  };
}

const PropertyDetails: React.FC<PropertyDetailsProps> = ({ property }) => {
  return (
    <div className="flex items-center gap-3 p-4 border-b">
      <img src={property.image} alt="Property" className="w-14 h-14 rounded object-cover" />
      <div className="flex-1">
        <div className="font-semibold text-sm truncate">{property.address}</div>
        <div className="flex gap-2 text-xs text-gray-500 mt-1">
          <span>🛏 {property.beds} Beds</span>
          <span>🛁 {property.baths} Baths</span>
          <span>📐 {property.sqft} sqft</span>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails; 