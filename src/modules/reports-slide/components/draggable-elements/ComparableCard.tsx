import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3 } from "lucide-react";
import ReiBedIcon from "@/assets/icons/bed.svg?react";
import ReiBathIcon from "@/assets/icons/bath.svg?react";
import ReiSqFtIcon from "@/assets/icons/sqft.svg?react";
import ReiLotIcon from "@/assets/icons/lot.svg?react";
import ReiBuiltIcon from "@/assets/icons/year_built.svg?react";
import ReiCarIcon from "@/assets/icons/car.svg?react";
import CompPinIcon from "@/assets/icons/pin.svg?react";
import { S3Image } from "@/components/shared/S3Image";
import type { Comp } from "@/redux/api/comps/compsTypes";

interface Props {
  comp: Comp;
  size?: 'small' | 'normal';
}

const PropertyMetric = ({
  icon: Icon,
  value,
  label,
}: {
  icon: any;
  value: string | number;
  label: string;
}) => {
  return (
    <div className="flex items-center gap-1 truncate text-sm text-muted-foreground" title={`${value} ${label}`}>
      <Icon className="h-4 w-4 text-gray-600" />
      <span>{value} {label}</span>
    </div>
  );
};

const ComparisonMetric = ({
  label,
  amount,
  percentage,
  trend,
}: {
  label: string;
  amount: string;
  percentage: number;
  trend: "up" | "down";
}) => {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-muted-foreground">{label}:</span>
      <div className="flex items-center gap-2">
        {trend === "up" ? (
          <span className="font-bold text-green-500">↑</span>
        ) : (
          <span className="font-bold text-red-500">↓</span>
        )}
        <span className={`text-sm font-medium ${trend === "up" ? "text-green-600" : "text-red-600"}`}>
          {amount} ({percentage}%)
        </span>
      </div>
    </div>
  );
};

export function ComparableCard({ comp, size = 'normal' }: Props) {
  const isSmall = size === 'small';
  
  // Format values
  const formatPrice = (price?: number) => 
    price ? `$${price.toLocaleString()}` : '$0';
  const formatNumber = (num?: number) => 
    num ? num.toLocaleString() : '0';
  
  // Status formatting
  const getDisplayStatus = (status?: string): "Active" | "Pending" | "Sold" => {
    switch (status) {
      case "for_sale": return "Active";
      case "sold": return "Sold";
      case "pending": return "Pending";
      default: return "Active";
    }
  };

  const displayStatus = getDisplayStatus(comp.listingStatus);
  const displayScore = comp.compScore ? Math.round(comp.compScore * 100) : 0;
  
  // Price tag styling based on comp type
  const priceTagBg = comp.compType === "sold" ? "bg-blue-50" : "bg-white";
  const priceTagBorder = comp.compType === "sold" ? "border-2 border-blue-500" : "border-0";

  const cardHeight = isSmall ? "h-[280px]" : "h-full";
  const imageHeight = isSmall ? "h-32" : "h-48";

  return (
    <Card className={`${cardHeight} max-w-[350px] w-full overflow-hidden p-0 bg-white border-gray-200`}>
      {/* Property Image with Overlays */}
      <div className="relative bg-gradient-to-br from-purple-200 to-blue-200">
        <S3Image
          s3Key={comp.displayImageS3Key}
          variant="property"
          alt="Property"
          className={`object-cover w-full ${imageHeight}`}
        />

        {/* Price Tag */}
        <div className="absolute top-2 left-2">
          <div className={`rounded-lg px-1 py-0.5 ${priceTagBg} ${priceTagBorder}`}>
            <span className="text-xs font-normal text-gray-900">{formatPrice(comp.price)}</span>
          </div>
        </div>

        {/* Score and Pin Icon */}
        <div className="absolute top-2 right-2 flex items-center gap-1">
          <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-1">
            <BarChart3 className="h-3 w-3 text-gray-600" />
            <span className="text-xs font-normal text-gray-900">{displayScore}</span>
          </div>
          <div className="rounded-[6px] bg-white p-1">
            <CompPinIcon className="h-4 w-4 text-gray-600" />
          </div>
        </div>

        {/* Status Badge */}
        <div className="absolute bottom-2 left-2">
          <Badge
            variant="default"
            className={`${
              displayStatus === "Sold" ? "border border-red-500 bg-red-100 text-red-500" :
              displayStatus === "Active" ? "border border-green-500 bg-green-100 text-green-500" :
              displayStatus === "Pending" ? "border border-orange-500 bg-orange-100 text-orange-500" :
              "bg-gray-100 text-gray-800"
            }`}
          >
            {displayStatus}
          </Badge>
        </div>
      </div>

      <CardContent className="p-0 flex flex-col flex-grow">
        {/* Address */}
        <div className="px-4 pb-2">
          <h2 className="text-m font-normal text-gray-900">{comp.address}</h2>
        </div>

        {!isSmall && (
          <>
            {/* Property Details Grid */}
            <div className="grid grid-cols-3 gap-2 border-b border-gray-200 px-2 py-4">
              <PropertyMetric icon={ReiBedIcon} value={comp.bedrooms || 0} label="Beds" />
              <PropertyMetric
                icon={ReiSqFtIcon}
                value={formatNumber(comp.squareFeet)}
                label="sqft"
              />
              <PropertyMetric
                icon={ReiBuiltIcon}
                value={`Built ${comp.yearBuilt || 'N/A'}`}
                label=""
              />
              <PropertyMetric icon={ReiBathIcon} value={comp.bathrooms || 0} label="Baths" />
              <PropertyMetric 
                icon={ReiLotIcon} 
                value={comp.lotSquareFeet ? (comp.lotSquareFeet / 43560).toFixed(2) : '0.30'} 
                label="lot" 
              />
              <PropertyMetric 
                icon={ReiCarIcon} 
                value={comp.propertyDetails?.garageType?.includes('2') ? 2 : 1} 
                label="Cars" 
              />
            </div>

            {/* Comparison Metrics */}
            <div className="border-b border-gray-200 px-2 py-4">
              <ComparisonMetric
                label="Average Price"
                amount={formatPrice(comp.price)}
                percentage={0}
                trend="up"
              />
              <ComparisonMetric
                label="Average sqft"
                amount={`${formatNumber(comp.squareFeet)} sqft`}
                percentage={0}
                trend="up"
              />
              <div className="flex items-center justify-between py-1">
                <span className="text-sm text-muted-foreground">Average Age:</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-red-500">↓</span>
                  <span className="text-sm font-medium text-red-600">
                    {comp.yearBuilt ? `${new Date().getFullYear() - comp.yearBuilt} years` : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            {/* Map Section */}
            <div className="p-4 flex flex-col flex-grow justify-end">
              <div className="relative h-32 overflow-hidden rounded-lg bg-gray-100">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-green-100">
                  {/* Simplified map representation */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">
                      S
                    </div>
                  </div>
                  <div className="absolute right-2 bottom-2 rounded bg-white px-2 py-1 text-xs font-medium text-gray-900">
                    Distance: {comp.distanceFromSubject?.toFixed(1) || '0.0'} mi
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {isSmall && (
          <div className="px-2 pb-2">
            <div className="grid grid-cols-2 gap-1 text-xs text-gray-600">
              <div>{comp.bedrooms || 0} bed, {comp.bathrooms || 0} bath</div>
              <div>{formatNumber(comp.squareFeet)} sqft</div>
              <div>Built {comp.yearBuilt || 'N/A'}</div>
              <div>{comp.distanceFromSubject?.toFixed(1) || '0.0'} mi</div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default ComparableCard;
