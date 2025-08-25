import React from "react";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { UserCard } from "@/components/shared/UserCard";

interface OfferCardProps {
  userId: string;
  name: string;
  location: string;
  profilePicture?: string;
  offerAmount?: string;
  connection?: string;
  isAddressRequest?: boolean;
}

export const OfferCard: React.FC<OfferCardProps> = ({
  userId,
  name,
  location,
  profilePicture,
  offerAmount,
  connection,
  isAddressRequest = false,
}) => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const isTablet = useMediaQuery("(max-width: 1024px)");

  return (
    <div className={`bg-card rounded-lg shadow-sm border border-border flex flex-col justify-between w-full ${
      isMobile 
        ? 'p-4 h-auto min-h-[120px]' 
        : isTablet 
          ? 'p-5 h-auto min-h-[130px]' 
          : 'p-6 h-auto min-h-[146px]'
    }`}>
      {/* User Profile Section using UserCard with integrated offer amount */}
      <div className="flex items-start flex-wrap">
        {/* Use UserCard component */}
        <div className="flex-1">
          <UserCard
            userId={userId}
            name={name}
            location={location}
            profilePicture={profilePicture}
            enableHover={false}
          />
        </div>
        
        {/* Offer Amount - positioned to the right of badge (only show for offers) */}
        {!isAddressRequest && offerAmount && (
          <div className="flex-shrink-0 ml-2">
            <span className={`${isMobile ? 'text-base' : 'text-lg'} font-bold text-foreground`}>{offerAmount}</span>
          </div>
        )}
      </div>

      {/* Action Buttons - Different buttons based on type */}
      <div className={`flex gap-2 ${isMobile ? 'mt-3' : 'mt-2'} flex-wrap`}>
        {isAddressRequest ? (
          // Address Request buttons
          <>
            <Button 
              size={isMobile ? "sm" : "sm"}
              className="flex-1 text-blue-600 border border-blue-600 hover:bg-blue-50 transition-colors font-normal bg-secondary"
            >
              Accept
            </Button>
            <Button 
              size={isMobile ? "sm" : "sm"}
              className="flex-1 text-red-600 border border-red-600 hover:bg-red-50 transition-colors font-normal bg-secondary"
            >
              Decline
            </Button>
          </>
        ) : (
          // Offer buttons
          <>
            <Button 
              size={isMobile ? "sm" : "sm"}
              className="flex-1 text-blue-600 border border-blue-600 hover:bg-blue-50 transition-colors font-normal bg-secondary"
            >
              Accept
            </Button>
            <Button 
              size={isMobile ? "sm" : "sm"}
              className="flex-1 text-green-600 border border-green-600 hover:bg-green-50 transition-colors font-normal bg-secondary"
            >
              Counter
            </Button>
            <Button 
              size={isMobile ? "sm" : "sm"}
              className="flex-1 text-red-600 border border-red-600 hover:bg-red-50 transition-colors font-normal bg-secondary"
            >
              Decline
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default OfferCard;
