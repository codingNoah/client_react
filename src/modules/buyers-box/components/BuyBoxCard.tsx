"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { 
  Bed, 
  Building, 
  Car, 
  Clock, 
  DollarSign, 
  Heart, 
  Home, 
  MapPin, 
  Ruler, 
  User ,
  Handshake,
  DoorOpen,
  Warehouse
} from "lucide-react";
import React from "react";
import DetailItem from "./DetailItem";
import Tag from "./Tag";
import CriteriaCard from "./CriteriaCard";

// Import custom icons from assets
import TownHomeIcon from "@/assets/icons/town_home.svg?react";
import BuyingTimelineIcon from "@/assets/icons/buying_timeline.svg?react";
import PriceRangeIcon from "@/assets/icons/price_range.svg?react";
import SqftIcon from "@/assets/icons/sqft_buyers.svg?react";
import ExitStrategiesIcon from "@/assets/icons/exit_strategies.svg?react";
import OccupancyIcon from "@/assets/icons/occupancy.svg?react";
import RehabLevelIcon from "@/assets/icons/rehab_level.svg?react";
import FinancingIcon from "@/assets/icons/financing.svg?react";
import BedIcon from "@/assets/icons/bed.svg?react";
import BathIcon from "@/assets/icons/bath.svg?react";
import BuiltIcon from "@/assets/icons/year_built.svg?react";
import ParkingIcon from "@/assets/icons/car.svg?react";
interface BuyBoxCriteria {
  propertyType: string;
  beds: string;
  sqft: string;
  priceRange: string;
  baths: string;
  parking: string;
  timeline: string;
  built: string;
  occupancy: string;
}

interface BuyBoxStrategy {
  exitStrategies: string[];
  rehabLevel: string;
  financing: string;
}

interface BuyBoxCardProps {
  city: string;
  state: string;
  status: 'active' | 'pending' | 'inactive';
  priceRange: string;
  criteria: BuyBoxCriteria;
  strategy: BuyBoxStrategy;
  onMoreDetails: () => void;
}

const statusConfig = {
  active: { label: 'Active', variant: 'default', className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' },
  pending: { label: 'Pending', variant: 'secondary', className: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' },
  inactive: { label: 'Inactive', variant: 'destructive', className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' },
};

export default function BuyBoxCard({
  city,
  state,
  status,
  priceRange,
  criteria,
  strategy,
  onMoreDetails,
}: BuyBoxCardProps) {
  const statusInfo = statusConfig[status];

  return (
    <Card className="w-full">
      <CardHeader className="px-3 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0">
          <div className="flex items-center gap-2 min-w-0">
            <h4 className="font-poppins text-lg font-semibold text-foreground truncate">
              {city}, {state}
            </h4>
            <span className={`inline-flex items-center justify-center rounded-full px-2 py-1 text-xs flex-shrink-0 ${statusInfo.className}`}>
              {statusInfo.label}
            </span>
          </div>
          <div className="flex items-center gap-1 text-foreground flex-shrink-0">
            <span className="font-poppins text-lg font-bold">
              {priceRange}</span>
            <Heart className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-2 sm:space-y-3 lg:space-y-4 px-3 sm:px-6">
        {/* Property Criteria Cards - 3 horizontal cards as shown in the image */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <CriteriaCard
            icon={<TownHomeIcon className="h-5 w-5" />}
            primaryText={criteria.propertyType}
            secondaryText="Property Type"
          />
          <CriteriaCard
            icon={<PriceRangeIcon className="h-5 w-5" />}
            primaryText={criteria.priceRange}
            secondaryText="Property Price Range"
          />
          <CriteriaCard
            icon={<BuyingTimelineIcon className="h-5 w-5" />}
            primaryText={criteria.timeline}
            secondaryText="Buying Timeline"
          />
        </div>

        {/* Property Details Grid - 3 columns for other criteria */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-1 sm:gap-0 lg:gap-4">
          <DetailItem
            icon={<BedIcon className="h-4 w-4" />}
            label="Beds"
            value={criteria.beds}
          />
          <DetailItem
            icon={<BathIcon className="h-4 w-4" />}
            label="Baths"
            value={criteria.baths}
          />
          <DetailItem
            icon={<BuiltIcon className="h-4 w-4" />}
            label="Built"
            value={criteria.built}
          />
          <DetailItem
            icon={<SqftIcon className="h-4 w-4" />}
            label="Sqft"
            value={criteria.sqft}
          />
          <DetailItem
            icon={<ParkingIcon className="h-4 w-4" />}
            label="Parking"
            value={criteria.parking}
          />
          <DetailItem
            icon={<OccupancyIcon className="h-4 w-4" />}
            label="Occupancy"
            value={criteria.occupancy}
          />
        </div>

        {/* Strategy and Financing */}
        <div className="space-y-3 pt-2 items-start">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2">
              <ExitStrategiesIcon className="h-4 w-4" />
              <span className="font-poppins text-sm font-medium text-muted-foreground">Exit Strategies:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {strategy.exitStrategies.map((strategy, index) => {
                let colorScheme: 'co-living' | 'short-term' | 'mid-term' | 'blue' = 'blue';
                
                if (strategy === 'Co-living') {
                  colorScheme = 'co-living';
                } else if (strategy === 'Short Term Rental') {
                  colorScheme = 'short-term';
                } else if (strategy === 'Mid Term Rental') {
                  colorScheme = 'mid-term';
                }
                
                return (
                  <Tag key={index} text={strategy} colorScheme={colorScheme} size="sm" />
                );
              })}
            </div>
          </div>
          
          <div className="flex flex-col lg:flex-row lg:items-start gap-3 lg:gap-4 rounded-md justify-between w-full">
            <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4 rounded-md w-full">
                <div className="flex items-center gap-2 bg-[var(--Component-colors-Utility-Brand-utility-brand-50_alt,#E6F0FF)] gap-2 px-2 py-1 rounded-lg min-w-0 dark:bg-background">
                    <RehabLevelIcon className="h-4 w-4 flex-shrink-0" />
                    <span className="font-poppins text-sm text-muted-foreground whitespace-nowrap">Rehab Level:</span>
                    <span className="font-poppins inline-flex items-center justify-center rounded-md px-2 py-1 text-sm font-semibold text-[var(--colors-text-text-primary-900,#121521)] min-w-0 dark:text-foreground">
                    {strategy.rehabLevel}
                    </span>
                </div>
                
                <div className="flex items-center gap-2 bg-[var(--Component-colors-Utility-Brand-utility-brand-50_alt,#E6F0FF)] gap-2 px-2 py-1 rounded-lg min-w-0 dark:bg-background">
                    <FinancingIcon className="h-4 w-4 flex-shrink-0" />
                    <span className="font-poppins text-sm text-muted-foreground whitespace-nowrap">Financing:</span>
                    <span className="font-poppins inline-flex items-center justify-center rounded-md px-2 py-1 text-sm font-semibold text-[var(--colors-text-text-primary-900,#121521)] min-w-0 dark:text-foreground">
                    {strategy.financing}
                    </span>
                </div>
            </div>
            <div className="pt-2 lg:pt-0 w-full sm:w-auto">
            <Button onClick={onMoreDetails} size="sm" className="w-full sm:w-auto">
                    More Details
                </Button>
            </div>
          </div>

        </div>

        {/* More Details Button */}
        
      </CardContent>
    </Card>
  );
}
