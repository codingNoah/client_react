import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp,MapPin } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import type { PropertyAddressRequestsData } from '../types';
import AddressRequestsSummary from './AddressRequestsSummary';
import AddressRequestRow from './AddressRequestRow';
import StatusBadge from './StatusBadge';
import { useMediaQuery } from '@/hooks/useMediaQuery';

interface PropertyAddressRequestsCardProps {
  data: PropertyAddressRequestsData;
  onAccept?: (requestId: string) => void;
  onDecline?: (requestId: string) => void;
  onCopy?: (requestId: string) => void;
  onMore?: (requestId: string) => void;
  className?: string;
}

export default function PropertyAddressRequestsCard({ 
  data, 
  onAccept, 
  onDecline, 
  onCopy, 
  onMore, 
  className 
}: PropertyAddressRequestsCardProps) {
  // Check if screen size is mobile (below 640px)
  const isMobile = useMediaQuery('(max-width: 639px)');
  
  const [isExpanded, setIsExpanded] = useState(data.isExpanded);

  return (
    <div className={cn('bg-card border border-border rounded-lg overflow-hidden dark:bg-background', className)}>
      {/* Property Header */}
      <div className={cn('p-4', isExpanded ? '' : 'border-b border-border dark:border-border')}>
        <div className="flex flex-col lg:flex-row items-start gap-4 w-full justify-between">
          {/* Property Image and Details - Original layout for < 1024px, new layout for ≥ 1024px */}
          <div className={cn(
            "flex flex-col sm:flex-row items-start gap-4 justify-center w-full",
            "lg:w-auto lg:flex-shrink-0"
          )}>
            <div className="relative w-full sm:w-[156px] h-[112px] flex-shrink-0">
              <img
                src={data.property.image}
                alt={`${data.property.address}`}
                className="w-full h-full object-cover rounded-lg opacity-100"
              />
              
              {/* Mobile Overlay - Status Badge and Price on top of image */}
              {isMobile && (
                <>
                  {/* Status Badge - Top Left */}
                  <div className="absolute top-2 left-2">
                    <StatusBadge 
                      status={data.property.status} 
                      size="sm"
                    />
                  </div>
                  
                  {/* Price - Top Right */}
                  <div className="absolute top-2 right-2">
                    <span className="bg-black/70 text-white px-2 py-1 rounded text-xs font-bold">
                      {data.property.price}
                    </span>
                  </div>
                </>
              )}
            </div>
            {/* Property Details - Original layout for < 1024px, new layout for ≥ 1024px */}
            <div className={cn(
              "flex-1 min-w-0 flex flex-col justify-start sm:justify-center lg:justify-center h-[112px]",
              "lg:flex-shrink-0 lg:whitespace-nowrap"
            )}>
                <div className={cn(
                  "flex items-center gap-2 mb-2",
                  "lg:flex-nowrap"
                )}>
                <span className={cn(
                  "text-xs sm:text-sm font-medium text-foreground dark:text-foreground",
                  "lg:whitespace-nowrap"
                )}>
                    {data.property.address}, {data.property.city}, {data.property.state} {data.property.zipCode}
                </span>
                <StatusBadge 
                    status={data.property.status} 
                    size="sm"
                    className={cn(
                      "hidden sm:block lg:block",
                      "lg:flex-shrink-0"
                    )}
                />
                </div>
                
                {/* Only show this section for non-mobile screens */}
                {!isMobile && (
                  <div className={cn(
                    "flex items-center justify-between gap-2 mb-2",
                    "lg:flex-nowrap"
                  )}>
                      <StatusBadge 
                          status={data.property.status} 
                          size="sm"
                          className={cn(
                            "sm:hidden lg:hidden",
                            "lg:flex-shrink-0"
                          )}
                      />
                      <p className={cn(
                        "font-bold text-foreground dark:text-foreground text-base",
                        "lg:flex-shrink-0"
                      )}>
                          {data.property.price}
                      </p>
                  </div>
                )}
            </div>
          </div>
          
          {/* Right side - Profile list takes remaining available space */}
          <div className="flex flex-col items-start lg:items-end justify-between h-auto lg:h-[112px] flex-shrink-0 w-full lg:w-auto lg:flex-1 lg:min-w-0 lg:overflow-hidden">
            {/* Profile Cards Row when collapsed, Hide Address Requests button when expanded */}
            {!isExpanded ? (
              <div className="flex flex-col items-start lg:items-end justify-between h-auto lg:h-[112px] w-full">
                {/* Profile Cards Row - Dynamically shows as many as can fit */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-row-reverse items-start sm:items-center gap-3 w-full lg:w-auto lg:justify-end lg:overflow-hidden">
                  
                  {/* For screens 1024px and above, dynamically show profiles that fit */}
                  {data.property.addressRequests.map((addressRequest, index) => {
                    // For mobile, show up to 6 profiles
                    if (isMobile && index >= 6) return null;
                    
                    // For screens 1024px+, show as many as can fit in available space
                    // We'll use a more dynamic approach based on container width
                    return (
                      <div key={addressRequest.id} className="flex items-center gap-2 min-w-0 lg:flex-shrink-0">
                        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                          <img
                            src={addressRequest.requester.avatar}
                            alt={addressRequest.requester.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <p className="text-xs text-foreground dark:text-foreground font-medium truncate">
                            {addressRequest.requester.name}
                          </p>
                          <p className="text-xs text-foreground dark:text-foreground flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-red-600" />
                            {addressRequest.requester.location }
                          </p>
                        </div>
                        {/* Vertical Line after each profile (except the last one) - Hidden on small screens */}
                        {index < data.property.addressRequests.length - 1 && (
                          <div className="hidden lg:block w-[1px] h-[50px] bg-[#D6D7DC] opacity-100 ml-2 flex-shrink-0" />
                        )}
                      </div>
                    );
                  })}
                  
                  {/* Dynamic "more" indicator - shows when profiles might be cut off */}
                  {!isMobile && data.property.addressRequests.length > 6 && (
                    <div className="hidden lg:flex items-center gap-2 min-w-0 flex-shrink-0">
                      <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-muted-foreground">
                          +{Math.max(0, data.property.addressRequests.length - 6)}
                        </span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <p className="text-xs text-muted-foreground font-medium truncate">
                          More requests
                        </p>
                        <p className="text-xs text-muted-foreground">
                          View all
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* View All Address Requests button when collapsed */}
                <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground hover:text-foreground w-full sm:w-auto justify-end lg:justify-start mt-4 lg:mt-0">
                      <>
                        View All offers
                        <ChevronDown className="h-4 w-4" />
                      </>
                    </Button>
                  </CollapsibleTrigger>
                </Collapsible>
              </div>
            ) : (
              <div className="flex flex-col items-start lg:items-end justify-between h-auto lg:h-[112px] w-full">
                {/* Address Requests Summary at top */}
                <div className="flex justify-start lg:justify-end w-full">
                  <AddressRequestsSummary
                    summary={data.addressRequestsSummary}
                    size="sm"
                    layout="horizontal"
                  />
                </div>
                
                {/* Hide Address Requests button when expanded */}
                <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground hover:text-foreground w-full sm:w-auto justify-end lg:justify-start mt-4 lg:mt-0">
                      <>
                        Hide offers
                        <ChevronUp className="h-4 w-4" />
                      </>
                    </Button>
                  </CollapsibleTrigger>
                </Collapsible>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Address Requests Content */}
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
          <div className="space-y-4 p-4 pt-0  ">
            {data.property.addressRequests.map((addressRequest) => (
              <AddressRequestRow
                key={addressRequest.id}
                addressRequest={addressRequest}
                onAccept={onAccept}
                onDecline={onDecline}
                onMore={onMore}
                size="md"
              />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

