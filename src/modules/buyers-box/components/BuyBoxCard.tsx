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
  User,
  Handshake,
  DoorOpen,
  Warehouse,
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
  status: "active" | "pending" | "inactive";
  priceRange: string;
  criteria: BuyBoxCriteria;
  strategy: BuyBoxStrategy;
  onMoreDetails: () => void;
}

const statusConfig = {
  active: {
    label: "Active",
    variant: "default",
    className:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  },
  pending: {
    label: "Pending",
    variant: "secondary",
    className:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  },
  inactive: {
    label: "Inactive",
    variant: "destructive",
    className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  },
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
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
          <div className="flex min-w-0 items-center gap-2">
            <h4 className="font-poppins text-foreground truncate text-lg font-semibold">
              {city}, {state}
            </h4>
            <span
              className={`inline-flex flex-shrink-0 items-center justify-center rounded-full px-2 py-1 text-xs ${statusInfo.className}`}
            >
              {statusInfo.label}
            </span>
          </div>
          <div className="text-foreground flex flex-shrink-0 items-center gap-1">
            <span className="font-poppins text-lg font-bold">{priceRange}</span>
            <Heart className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-2 px-3 sm:space-y-3 sm:px-6 lg:space-y-4">
        {/* Property Criteria Cards - 3 horizontal cards as shown in the image */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <CriteriaCard
            icon={<TownHomeIcon className="h-5 w-5" />}
            primaryText={criteria?.propertyType}
            secondaryText="Property Type"
          />
          <CriteriaCard
            icon={<PriceRangeIcon className="h-5 w-5" />}
            primaryText={criteria?.priceRange}
            secondaryText="Property Price Range"
          />
          <CriteriaCard
            icon={<BuyingTimelineIcon className="h-5 w-5" />}
            primaryText={criteria?.timeline}
            secondaryText="Buying Timeline"
          />
        </div>

        {/* Property Details Grid - 3 columns for other criteria */}
        <div className="grid grid-cols-2 gap-1 sm:gap-0 lg:grid-cols-3 lg:gap-4">
          <DetailItem
            icon={<BedIcon className="h-4 w-4" />}
            label="Beds"
            value={criteria?.beds}
          />
          <DetailItem
            icon={<BathIcon className="h-4 w-4" />}
            label="Baths"
            value={criteria?.baths}
          />
          <DetailItem
            icon={<BuiltIcon className="h-4 w-4" />}
            label="Built"
            value={criteria?.built}
          />
          <DetailItem
            icon={<SqftIcon className="h-4 w-4" />}
            label="Sqft"
            value={criteria?.sqft}
          />
          <DetailItem
            icon={<ParkingIcon className="h-4 w-4" />}
            label="Parking"
            value={criteria?.parking}
          />
          <DetailItem
            icon={<OccupancyIcon className="h-4 w-4" />}
            label="Occupancy"
            value={criteria?.occupancy}
          />
        </div>

        {/* Strategy and Financing */}
        <div className="items-start space-y-3 pt-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex items-center gap-2">
              <ExitStrategiesIcon className="h-4 w-4" />
              <span className="font-poppins text-muted-foreground text-sm font-medium">
                Exit Strategies:
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {strategy?.exitStrategies?.map((strategy, index) => {
                let colorScheme:
                  | "co-living"
                  | "short-term"
                  | "mid-term"
                  | "blue" = "blue";

                if (strategy === "Co-living") {
                  colorScheme = "co-living";
                } else if (strategy === "Short Term Rental") {
                  colorScheme = "short-term";
                } else if (strategy === "Mid Term Rental") {
                  colorScheme = "mid-term";
                }

                return (
                  <Tag
                    key={index}
                    text={strategy}
                    colorScheme={colorScheme}
                    size="sm"
                  />
                );
              })}
            </div>
          </div>

          <div className="flex w-full flex-col justify-between gap-3 rounded-md lg:flex-row lg:items-start lg:gap-4">
            <div className="flex w-full flex-col gap-3 rounded-md sm:flex-row sm:items-start sm:gap-4">
              <div className="dark:bg-background flex min-w-0 items-center gap-2 rounded-lg bg-[var(--Component-colors-Utility-Brand-utility-brand-50_alt,#E6F0FF)] px-2 py-1">
                <RehabLevelIcon className="h-4 w-4 flex-shrink-0" />
                <span className="font-poppins text-muted-foreground text-sm whitespace-nowrap">
                  Rehab Level:
                </span>
                <span className="font-poppins dark:text-foreground inline-flex min-w-0 items-center justify-center rounded-md px-2 py-1 text-sm font-semibold text-[var(--colors-text-text-primary-900,#121521)]">
                  {strategy?.rehabLevel}
                </span>
              </div>

              <div className="dark:bg-background flex min-w-0 items-center gap-2 rounded-lg bg-[var(--Component-colors-Utility-Brand-utility-brand-50_alt,#E6F0FF)] px-2 py-1">
                <FinancingIcon className="h-4 w-4 flex-shrink-0" />
                <span className="font-poppins text-muted-foreground text-sm whitespace-nowrap">
                  Financing:
                </span>
                <span className="font-poppins dark:text-foreground inline-flex min-w-0 items-center justify-center rounded-md px-2 py-1 text-sm font-semibold text-[var(--colors-text-text-primary-900,#121521)]">
                  {strategy?.financing}
                </span>
              </div>
            </div>
            <div className="w-full pt-2 sm:w-auto lg:pt-0">
              <Button
                onClick={onMoreDetails}
                size="sm"
                className="w-full sm:w-auto"
              >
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
