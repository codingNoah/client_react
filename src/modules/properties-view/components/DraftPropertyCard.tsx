import { Users } from 'lucide-react';
import type { Property } from '@/modules/dashboard/types/index';
import PropertyBaseCard from '@/modules/properties-view/components/PropertyBaseCard';
import MoreSquareIcon from '@/assets/icons/more_square.svg';
import NancyImage from '@/assets/nancy.png';
import RandomMImage from '@/assets/randomm.png';
import RandomWImage from '@/assets/randomw.png';
import ShadImage from '@/assets/shad.png';

interface DraftPropertyCardProps {
  property: Property;
  onMoreOptions: (id: string) => void;
}

export function DraftPropertyCard({ property }: DraftPropertyCardProps) {
  // Convert dashboard Property to properties-view Property format
  const propertyViewData = {
    propertyID: property.id,
    userID: '1',
    dealType: property.paymentType.toLowerCase() as 'cash' | 'creative',
    propertyStatus: 'published' as const,
    location: property.address,
    street: property.address.split(',')[0] || property.address,
    city: property.address.split(',')[1]?.trim() || '',
    state: property.address.split(',')[2]?.trim() || '',
    zipCode: property.address.split(',')[3]?.trim() || '',
    bedrooms: property.beds.toString(),
    bathrooms: property.baths.toString(),
    propertySize: property.sqft,
    images: [{ s3_key: property.image, order: '1' }],
    propertyDetails: {
      apn: '',
      hoaDuesFrequency: '',
      hoaDues: 0,
      legalDescription: '',
      subdivisionName: '',
      waterType: 'municipal' as const,
      wasteType: 'sewer' as const,
      electricSupply: 'yes' as const,
    },
    additionalInfo: {
      interior: {
        appliances: [],
        basement: '',
        flooring: [],
      },
      utilityDetails: {
        cooling: [],
        heating: [],
        heatingFuel: [],
      },
      others: {
        indoorFeatures: [],
        exteriorMaterial: [],
        roofAge: '',
        foundation: '',
      },
    },
  };

  function onMoreOptions(id: string): void {
    throw new Error('Function not implemented.');
  }

  return (
    <div className="space-y-3 w-full">
      <PropertyBaseCard property={propertyViewData} paymentType={property.paymentType} />
      
      {/* Additional Dashboard Features */}
      <div className="space-y-2 mt-4 w-full">
        {/* Progress Icons Row */}
        <div className="flex opacity-30 w-full gap-[1px]">
          <div className="flex-1 h-[6px] bg-[#22973F] rounded-sm" />
          <div className="flex-1 h-[6px] bg-[#22973F] rounded-l-sm" />
          <div className="flex-1 h-[6px] bg-[#F97C00] rounded-l-sm" />
          <div className="flex-1 h-[6px] bg-[#22973F] rounded-l-sm" />
          <div className="flex-1 h-[6px] bg-[#6C6D89] rounded-l-sm" />
          <div className="flex-1 h-[6px] bg-[#0066FF] rounded-l-sm" />
          <div className="flex-1 h-[6px] bg-[#6C6D89] rounded-l-sm" />
          <div className="flex-1 h-[6px] bg-[#6C6D89] rounded-l-sm" />
          <div className="flex-1 h-[6px] bg-[#22973F] rounded-l-sm" />
          <div className="flex-1 h-[6px] bg-[#6C6D89] rounded-l-sm" />
        </div>
        
        {/* First Row: Shared with text and timestamp */}
        <div className="flex items-center justify-between mt-4">
          <span className="font-['Poppins'] font-normal text-xs leading-[18px] text-[#4D506B] dark:text-gray-300">Shared with</span>
          <span className="font-['Poppins'] font-normal text-xs leading-[18px] text-right text-[#3A3D5A] dark:text-gray-400">
            {property.addedDate}
          </span>
        </div>
        
        {/* Second Row: Profile images and three dots */}
        <div className="flex items-center justify-between">
          <div className="flex -space-x-2">
            {property.sharedWith.slice(0, 4).map((user, index) => {
              // Use different images for variety
              const profileImages = [NancyImage, RandomMImage, RandomWImage, ShadImage];
              const imageSrc = profileImages[index % profileImages.length];
              
              return (
                <div 
                  key={index}
                  className="w-[36px] h-[36px] rounded-[44px] border-2 border-white dark:border-gray-800 flex items-center justify-center overflow-hidden opacity-100"
                >
                  <img 
                    src={imageSrc} 
                    alt={`Profile ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              );
            })}
            {property.sharedWith.length > 4 && (
              <div 
                className="w-[36px] h-[36px] rounded-[44px] bg-gray-200 dark:bg-gray-600 border-2 border-white dark:border-gray-800 flex items-center justify-center opacity-100"
              >
                <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                  +{property.sharedWith.length - 4}
                </span>
              </div>
            )}
          </div>
          
          {/* Three dots icon */}
          <img 
            src={MoreSquareIcon} 
            alt="More options" 
            className="w-4 h-4 cursor-pointer dark:invert"
            onClick={() => onMoreOptions(property.id)}
          />
        </div>
      </div>
    </div>
  );
}
