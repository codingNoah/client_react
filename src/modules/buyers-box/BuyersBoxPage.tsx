"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus } from "lucide-react";
import React, { useState } from "react";
import BuyerProfileHeader from "./components/BuyerProfileHeader";
import BuyBoxCard from "./components/BuyBoxCard";
import LocationCollapsibleSection from "./components/LocationCollapsibleSection";
import AnimatedToggle from "@/components/shared/AnimatedToggle";

// Custom 4-line icon component
const FourLinesIcon = () => (
  <div className="flex flex-col gap-0.5 justify-center items-center">
    <div className="w-[18px] h-[2px] bg-[#1179EC] rounded-sm"></div>
    <div className="w-[18px] h-[2px] bg-[#1179EC] rounded-sm"></div>
    <div className="w-[18px] h-[2px] bg-[#1179EC] rounded-sm"></div>
    <div className="w-[18px] h-[2px] bg-[#1179EC] rounded-sm"></div>
  </div>
);

// Custom 2x2 grid of squares component
const FourSquaresIcon = () => (
  <div className="grid grid-cols-2 gap-0.5 justify-center items-center">
    <div className="w-2 h-2 bg-[#898989] rounded-sm"></div>
    <div className="w-2 h-2 bg-[#898989] rounded-sm"></div>
    <div className="w-2 h-2 bg-[#898989] rounded-sm"></div>
    <div className="w-2 h-2 bg-[#898989] rounded-sm"></div>
  </div>
);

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

interface BuyBox {
  city: string;
  state: string;
  status: 'active' | 'pending' | 'inactive';
  priceRange: string;
  criteria: BuyBoxCriteria;
  strategy: BuyBoxStrategy;
}

interface LocationData {
  location: string;
  buyBoxCount: number;
  buyBoxes: BuyBox[];
}

interface BuyerMetrics {
  currentBudget: string;
  buyBoxes: number;
  active: number;
  matchRate: string;
}

interface BuyerProfile {
  name: string;
  avatar: string;
  location: string;
  phone: string;
  email: string;
  metrics: BuyerMetrics;
}

// Mock data - in a real app this would come from an API
const mockBuyerData: BuyerProfile = {
  name: "Smentha Diamond",
  avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
  location: "Akron, OH",
  phone: "(555) 123-4567",
  email: "SamanthaDiamond@example.com",
  metrics: {
    currentBudget: "150K",
    buyBoxes: 7,
    active: 4,
    matchRate: "89%",
  },
};

const mockLocationData: LocationData[] = [
  {
    location: "Texas",
    buyBoxCount: 3,
    buyBoxes: [
      {
        city: "Houston",
        state: "TX",
        status: "active" as const,
        priceRange: "$70K - $200K",
        criteria: {
          propertyType: "Townhome",
          beds: "2-3",
          baths: "2-3",
          built: "1985-2010",
          sqft: "1985-2010",
          parking: "Yes",
          occupancy: "Vacant",
          priceRange: "Up to $200K",
          timeline: "Ready to buy in 30 days",
          
        },
        strategy: {
          exitStrategies: ["Co-living", "Short Term Rental", "Mid Term Rental"],
          rehabLevel: "Light",
          financing: "Cash",
        },
      },
      {
        city: "Dallas",
        state: "TX",
        status: "pending" as const,
        priceRange: "$70K - $300K",
        criteria: {
          propertyType: "Townhome",
          beds: "2-3",
          sqft: "1985-2010",
          priceRange: "Up to $200K",
          baths: "2-3",
          parking: "Yes",
          timeline: "Ready to buy in 30 days",
          built: "1985-2010",
          occupancy: "Vacant",
        },
        strategy: {
          exitStrategies: ["Co-living", "Short Term Rental", "Mid Term Rental"],
          rehabLevel: "Mid",
          financing: "Cash",
        },
      },
      {
        city: "Austin",
        state: "TX",
        status: "inactive" as const,
        priceRange: "$100K - $400K",
        criteria: {
          propertyType: "Townhome",
          beds: "2-3",
          sqft: "1985-2010",
          priceRange: "Up to $200K",
          baths: "2-3",
          parking: "Yes",
          timeline: "Ready to buy in 30 days",
          built: "1985-2010",
          occupancy: "Vacant",
        },
        strategy: {
          exitStrategies: ["Co-living", "Short Term Rental", "Mid Term Rental"],
          rehabLevel: "Mid",
          financing: "SubTo",
        },
      },
    ],
  },
  {
    location: "California",
    buyBoxCount: 2,
    buyBoxes: [
      {
        city: "Los Angeles",
        state: "CA",
        status: "active" as const,
        priceRange: "$200K-$500K",
        criteria: {
          propertyType: "Townhome",
          beds: "2-3",
          sqft: "1200-1800",
          priceRange: "Up to $500K",
          baths: "2-3",
          parking: "Yes",
          timeline: "Ready to buy in 90 days",
          built: "1980-1995",
          occupancy: "Vacant",
        },
        strategy: {
          exitStrategies: ["Long Term Rental", "Fix & Flip"],
          rehabLevel: "Heavy",
          financing: "Hard Money",
        },
      },
      {
        city: "San Diego",
        state: "CA",
        status: "inactive" as const,
        priceRange: "$150K-$400K",
        criteria: {
          propertyType: "Single Family",
          beds: "3-4",
          sqft: "1600-2200",
          priceRange: "Up to $400K",
          baths: "2-3",
          parking: "Yes",
          timeline: "Ready to buy in 120 days",
          built: "1975-1990",
          occupancy: "Owner Occupied",
        },
        strategy: {
          exitStrategies: ["Long Term Rental"],
          rehabLevel: "Mid",
          financing: "Conventional",
        },
      },
    ],
  },
  {
    location: "Pennsylvania",
    buyBoxCount: 1,
    buyBoxes: [
      {
        city: "Philadelphia",
        state: "PA",
        status: "active" as const,
        priceRange: "$50K-$150K",
        criteria: {
          propertyType: "Single Family",
          beds: "2-3",
          sqft: "1000-1500",
          priceRange: "Up to $150K",
          baths: "1-2",
          parking: "No",
          timeline: "Ready to buy in 30 days",
          built: "1920-1950",
          occupancy: "Vacant",
        },
        strategy: {
          exitStrategies: ["Fix & Flip", "Long Term Rental"],
          rehabLevel: "Heavy",
          financing: "Cash",
        },
      },
    ],
  },
  {
    location: "New York City",
    buyBoxCount: 1,
    buyBoxes: [
      {
        city: "Brooklyn",
        state: "NY",
        status: "pending" as const,
        priceRange: "$300K-$800K",
        criteria: {
          propertyType: "Multi-Family",
          beds: "2-4",
          sqft: "800-1500",
          priceRange: "Up to $800K",
          baths: "1-2",
          parking: "No",
          timeline: "Ready to buy in 180 days",
          built: "1900-1950",
          occupancy: "Tenant Occupied",
        },
        strategy: {
          exitStrategies: ["Long Term Rental", "Value Add"],
          rehabLevel: "Heavy",
          financing: "Portfolio",
        },
      },
    ],
  },
];

export default function BuyersBoxPage() {
  const [buyerType, setBuyerType] = useState<'cash' | 'creative'>('cash');

  const handleMoreDetails = (city: string, state: string) => {
    console.log(`More details for ${city}, ${state}`);
    // In a real app, this would navigate to a detailed view or open a modal
  };

  const handleAddBuyBoxes = () => {
    console.log('Add Buy Boxes clicked');
    // In a real app, this would open a form to create new buy boxes
  };

  const handleBuyerTypeChange = (value: string) => {
    setBuyerType(value as 'cash' | 'creative');
    console.log(`Buyer type changed to: ${value}`);
    // In a real app, this would filter the data based on buyer type
  };

  return (
    <div className="w-full px-3 sm:px-4 md:px-6 py-4 sm:py-6 max-w-none bg-white dark:bg-background">
      {/* Top Navigation - Fixed to match the image */}
      <div className="mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Top row on mobile: Buyers text and Add Buy Boxes button */}
          <div className="flex items-center justify-between sm:hidden">
            <h1 className="font-poppins text-xl sm:text-2xl font-medium text-foreground">Buyers</h1>
            <Button onClick={handleAddBuyBoxes} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Buy Boxes
            </Button>
          </div>
          
          {/* Left side: Buyers text and Cash/Creative pills (hidden on mobile) */}
          <div className="hidden sm:flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <h1 className="font-poppins text-xl sm:text-2xl font-medium text-foreground">Buyers</h1>
            <AnimatedToggle
              options={[
                { value: 'cash', label: 'Cash' },
                { value: 'creative', label: 'Creative' }
              ]}
              value={buyerType}
              onChange={handleBuyerTypeChange}
              className="w-auto gap-2 dark:gap-0 "
              itemClassName="h-6 px-2 text-xs font-medium cursor-pointer  data-[state=on]:bg-white dark:data-[state=on]:bg-background"
            />
          </div>
          
          {/* Right side: Add Buy Boxes button and view toggles (hidden on mobile) */}
          <div className="hidden sm:flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <Button onClick={handleAddBuyBoxes} className="flex items-center gap-2 w-full sm:w-auto">
              <Plus className="h-4 w-4" />
                Add Buy Boxes
            </Button>
            
            <div className="hidden sm:flex border border-border rounded-lg w-full sm:w-auto">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 flex-1 sm:flex-none rounded-r-none"
              >
                <FourLinesIcon />
              </Button>
              
              <div className="w-[1px] h-[19px] bg-[#BBBDC5] rounded-[10px] self-center"></div>
              
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 flex-1 sm:flex-none rounded-l-none"
              >
                <FourSquaresIcon />
              </Button>
            </div>
          </div>
          
        </div>
      </div>

      {/* Buyer Profile Header */}
      <BuyerProfileHeader {...mockBuyerData} />

      {/* Cash/Creative toggle on mobile (below Profile Header) */}
      <div className="flex sm:hidden w-full mb-4 sticky top-0 z-10 bg-white dark:bg-background py-2">
        <AnimatedToggle
          options={[
            { value: 'cash', label: 'Cash' },
            { value: 'creative', label: 'Creative' }
          ]}
          value={buyerType}
          onChange={handleBuyerTypeChange}
          className="w-full gap-2 dark:gap-0 "
          itemClassName="h-6 px-2 text-xs font-medium cursor-pointer  data-[state=on]:bg-white dark:data-[state=on]:bg-background"
        />
      </div>

      {/* Location Sections */}
      <div className="space-y-4">
        {mockLocationData.map((locationData) => (
          <LocationCollapsibleSection
            key={locationData.location}
            location={locationData.location}
            buyBoxCount={locationData.buyBoxCount}
            defaultOpen={locationData.location === "Texas"} // Texas expanded by default
          >
            <div className={`grid gap-3 sm:gap-4 ${
              'grid-cols-1 md:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1 2xl:grid-cols-2' 
            }`}>
              {locationData.buyBoxes.map((buyBox) => (
                <BuyBoxCard
                  key={`${buyBox.city}-${buyBox.state}`}
                  city={buyBox.city}
                  state={buyBox.state}
                  status={buyBox.status}
                  priceRange={buyBox.priceRange}
                  criteria={buyBox.criteria}
                  strategy={buyBox.strategy}
                  onMoreDetails={() => handleMoreDetails(buyBox.city, buyBox.state)}
                />
              ))}
            </div>
          </LocationCollapsibleSection>
        ))}
      </div>
    </div>
  );
}
