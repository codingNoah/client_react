import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ExtendedComp } from "../../lib/propertyDetailType";
import { Home, DollarSign, User, Info, BarChart3, Copy, Check } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import ReiBedIcon from "@/assets/icons/bed.svg?react";
import ReiBathIcon from "@/assets/icons/bath.svg?react";
import ReiSqFtIcon from "@/assets/icons/sqft.svg?react";
import ReiLotIcon from "@/assets/icons/lot.svg?react";
import ReiBuiltIcon from "@/assets/icons/year_built.svg?react";
import ReiCarIcon from "@/assets/icons/car.svg?react";
import CompPinIcon from "@/assets/icons/pin.svg?react";
import ExternalLinks, { type ExternalLinkItem } from "@/components/shared/ExternalLinks";
import { S3Image } from "@/components/shared/S3Image";
import PropertyMap from "./PropertyMap";
import { useState } from "react";

const PropertyMetric = ({
  icon: Icon,
  value,
  label,
}: {
  icon: any;
  value: string | number;
  label: string;
}) => {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  const themeClasses = {
    text: isDarkMode ? 'text-gray-300' : 'text-muted-foreground',
    iconColor: isDarkMode ? 'text-white' : 'text-gray-600',
  };

  return (
    <div
      className={`flex items-center gap-1 truncate text-sm ${themeClasses.text}`}
      title={`${value} ${label}`}
    >
      <Icon className={`h-4 w-4 ${themeClasses.iconColor}`} />
      <span>
        {value} {label}
      </span>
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
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  const themeClasses = {
    text: isDarkMode ? 'text-gray-300' : 'text-muted-foreground',
  };

  return (
    <div className="flex items-center justify-between py-1">
      <span className={`text-sm ${themeClasses.text}`}>{label}:</span>
      <div className="flex items-center gap-2">
        {trend === "up" ? (
          <span className="font-bold text-green-500">↑</span>
        ) : (
          <span className="font-bold text-red-500">↓</span>
        )}
        <span
          className={`text-sm font-medium ${
            trend === "up" && label === "Average sqft"
              ? "text-green-600"
              : "text-red-600"
          }`}
        >
          {amount} ({percentage}%)
        </span>
      </div>
    </div>
  );
};

export function PropertyCard({
  activeTab,
  source,
  price,
  score,
  address,
  beds,
  baths,
  sqft,
  lotSize,
  yearBuilt,
  carSpaces,
  status,
  averagePrice,
  averageSqft,
  averageAge,
  distance,
  imageS3Key,
  pinned,
  latitude,
  longitude,
  financialInfo,
  ownerInfo,
  propertyInfo,
  onPinToggle,
}: ExtendedComp & { onPinToggle: () => void }) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const [activeCardTab, setActiveCardTab] = useState<'home' | 'financial' | 'owner' | 'info'>('home');
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
    } catch (err) {
      console.error('Failed to copy address:', err);
    }
  };
  

  const themeClasses = {
    cardBg: isDarkMode ? 'bg-gray-800' : 'bg-white',
    cardBorder: isDarkMode ? 'border-gray-700' : 'border-gray-200',
    text: isDarkMode ? 'text-gray-100' : 'text-gray-900',
    textSecondary: isDarkMode ? 'text-gray-300' : 'text-gray-600',
    textMuted: isDarkMode ? 'text-gray-400' : 'text-gray-500',
    border: isDarkMode ? 'border-gray-700' : 'border-gray-200',
    badgeBg: isDarkMode ? 'bg-gray-700' : 'bg-gray-100',
    badgeText: isDarkMode ? 'text-gray-200' : 'text-gray-700',
    iconBg: isDarkMode ? 'bg-gray-700' : 'bg-white',
    iconColor: isDarkMode ? 'text-white' : 'text-gray-600 stroke-gray-600',
    iconColorSecondary: isDarkMode ? 'text-white' : 'text-gray-400',
    mapBg: isDarkMode ? 'bg-gray-700' : 'bg-gray-100',
    mapGradient: isDarkMode ? 'from-blue-800 to-green-800' : 'from-blue-100 to-green-100',
  };


  const priceTagBg =
    activeTab === "SoldComps"
      ? source === "legacy"
        ? isDarkMode ? "bg-green-900" : "bg-green-50"
        : isDarkMode ? "bg-blue-500" : "bg-blue-50"
      : isDarkMode ? "bg-gray-700" : "bg-white";
  const priceTagBorder =
    activeTab === "SoldComps"
      ? source === "legacy"
        ? "border-2 border-green-500"
        : "border-2 border-blue-500"
      : "border-0";

  // Sample external links - in real implementation, these would come from props or API
  const externalLinks: ExternalLinkItem[] = [
    {
      type: 'zillow',
      url: `https://www.zillow.com/homedetails/${address.replace(/\s+/g, '-')}`,
      label: 'View on Zillow'
    },
    {
      type: 'google-maps',
      url: `https://www.google.com/maps/search/${encodeURIComponent(address)}`,
      label: 'View on Google Maps'
    }
  ];

  const renderTabContent = () => {
    switch (activeCardTab) {
      case 'home':
        return (
          <>
            {/* Property Details Grid */}
            <div className={`grid grid-cols-3 gap-2 border-b-1 ${themeClasses.border} px-2 py-4`}>
              <PropertyMetric icon={ReiBedIcon} value={beds} label="Beds" />
              <PropertyMetric
                icon={ReiSqFtIcon}
                value={`${(sqft || 0).toLocaleString()}`}
                label="sqft"
              />
              <PropertyMetric
                icon={ReiBuiltIcon}
                value={`Built ${yearBuilt}`}
                label=""
              />
              <PropertyMetric icon={ReiBathIcon} value={baths} label="Baths" />
              <PropertyMetric icon={ReiLotIcon} value={lotSize} label="lot" />
              <PropertyMetric icon={ReiCarIcon} value={carSpaces} label="Cars" />
            </div>

            {/* Comparison Metrics */}
            <div className={`border-b ${themeClasses.border} px-2 py-4`}>
              <ComparisonMetric
                label="Average Price"
                amount={averagePrice.amount}
                percentage={averagePrice.percentage}
                trend={averagePrice.trend}
              />
              <ComparisonMetric
                label="Average sqft"
                amount={averageSqft.amount}
                percentage={averageSqft.percentage}
                trend={averageSqft.trend}
              />
              <div className="flex items-center justify-between py-1">
                <span className={`text-sm ${themeClasses.textSecondary}`}>Average Age:</span>
                <div className="flex items-center gap-2">
                  {averageAge.trend === "up" ? (
                    <span className="font-bold text-green-500">↑</span>
                  ) : (
                    <span className="font-bold text-red-500">↓</span>
                  )}
                  <span
                    className={`text-sm font-medium ${averageAge.trend === "up" ? "text-green-600" : "text-red-600"}`}
                  >
                    {averageAge.amount}
                  </span>
                </div>
              </div>
            </div>
          </>
        );
      
      case 'financial':
        return (
          <div className={`px-2 py-4`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={`text-sm ${themeClasses.textSecondary}`}>Estimated Value:</span>
                <span className={`text-sm font-medium ${themeClasses.text}`}>
                  {financialInfo?.estimatedValue || "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${themeClasses.textSecondary}`}>Last Sale:</span>
                <span className={`text-sm font-medium ${themeClasses.text}`}>
                  {financialInfo?.lastSale || "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${themeClasses.textSecondary}`}>Sale Date:</span>
                <span className={`text-sm font-medium ${themeClasses.text}`}>
                  {financialInfo?.saleDate || "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${themeClasses.textSecondary}`}>Price per sqft:</span>
                <span className={`text-sm font-medium ${themeClasses.text}`}>
                  {financialInfo?.pricePerSqft || "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${themeClasses.textSecondary}`}>Estimated Rent:</span>
                <span className={`text-sm font-medium ${themeClasses.text}`}>
                  {financialInfo?.estimatedRent || "N/A"}
                </span>
              </div>
            </div>
          </div>
        );
      
      case 'owner':
        return (
          <div className={`px-2 py-4`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={`text-sm ${themeClasses.textSecondary}`}>Owner Name:</span>
                <span className={`text-sm font-medium ${themeClasses.text}`}>
                  {ownerInfo?.ownerName || "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${themeClasses.textSecondary}`}>Mailing Address:</span>
                <span className={`text-sm font-medium ${themeClasses.text}`}>
                  {ownerInfo?.mailingAddress || "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${themeClasses.textSecondary}`}>Out of State:</span>
                <span className={`text-sm font-medium ${themeClasses.text}`}>
                  {ownerInfo?.outOfState ? "Yes" : "No"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${themeClasses.textSecondary}`}>Absentee:</span>
                <span className={`text-sm font-medium ${themeClasses.text}`}>
                  {ownerInfo?.absentee ? "Yes" : "No"}
                </span>
              </div>
            </div>
          </div>
        );
      
      case 'info':
        return (
          <div className={`px-2 py-4`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={`text-sm ${themeClasses.textSecondary}`}>Land Use:</span>
                <span className={`text-sm font-medium ${themeClasses.text}`}>
                  {propertyInfo?.landUse || "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${themeClasses.textSecondary}`}>Agent:</span>
                <span className={`text-sm font-medium ${themeClasses.text}`}>
                  {propertyInfo?.agent || "N/A"}
                </span>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <Card className={`h-full w-full overflow-hidden p-0 min-h-full ${themeClasses.cardBg} ${themeClasses.cardBorder}`}>
      {/* Property Image with Overlays */}
      <div className="relative bg-gradient-to-br from-purple-200 to-blue-200">
        <S3Image
          s3Key={imageS3Key}
          variant="property"
          alt="Property"
          className="object-cover w-full h-48"
        />

        {/* Price Tag */}
        <div className="absolute top-2 left-2">
          <div
            className={`rounded-lg px-1 py-0.5 ${priceTagBg} ${priceTagBorder}`}
          >
            <span className={`text-xs font-normal ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>{price}</span>
          </div>
        </div>

        {/* Score and Pin Icon */}
        <div className="absolute top-2 right-2 flex items-center gap-1">
          <div className={`flex items-center gap-2 rounded-lg ${themeClasses.iconBg} px-3 py-1`}>
            <BarChart3 className={`h-3 w-3 ${themeClasses.iconColor}`} />
            <span className={`text-xs font-normal ${themeClasses.text}`}>{score}</span>
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onPinToggle();
            }}
            className={`rounded-[6px] ${pinned ? 'bg-blue-600' : themeClasses.iconBg} p-1 hover:opacity-80 transition-opacity`}
          >
            <CompPinIcon className={`h-4 w-4 ${pinned ? 'text-white' : themeClasses.iconColor}`} />
          </button>
        </div>

        {/* Status Badge */}
        <div className="absolute bottom-2 left-2">
          <Badge
            variant="default"
            className={`${status === "Sold" ? "border border-red-500 bg-red-100 text-red-500" : ""} ${status === "Active" ? "border border-green-500 bg-green-100 text-green-500" : ""} ${status === "Pending" ? "border border-orange-500 bg-orange-100 text-orange-500" : ""} ${!["Sold", "Active", "Pending"].includes(status) ? `${themeClasses.badgeBg} ${themeClasses.badgeText}` : ""} `}
          >
            {status}
          </Badge>
        </div>

        {/* External Links */}
        <ExternalLinks links={externalLinks} />
      </div>

      <CardContent className="p-0 flex flex-col flex-grow">
        {/* Address */}
        <div className="px-4 pb-2">
          <div 
            className={`flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity`}
            onClick={copyToClipboard}
            title="Click to copy address"
          >
            <h2 className={`text-m font-normal ${themeClasses.text}`}>{address}</h2>
            {copied ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className={`flex border-b ${themeClasses.border}`}>
          <Button
            variant="ghost"
            size="sm"
            className={`flex-1 rounded-none ${activeCardTab === 'home' ? 'border-b-2 border-blue-600 text-blue-600' : ''}`}
            onClick={() => setActiveCardTab('home')}
          >
            <Home className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className={`flex-1 rounded-none ${activeCardTab === 'financial' ? 'border-b-2 border-blue-600 text-blue-600' : ''}`}
            onClick={() => setActiveCardTab('financial')}
          >
            <DollarSign className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className={`flex-1 rounded-none ${activeCardTab === 'owner' ? 'border-b-2 border-blue-600 text-blue-600' : ''}`}
            onClick={() => setActiveCardTab('owner')}
          >
            <User className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className={`flex-1 rounded-none ${activeCardTab === 'info' ? 'border-b-2 border-blue-600 text-blue-600' : ''}`}
            onClick={() => setActiveCardTab('info')}
          >
            <Info className="h-4 w-4" />
          </Button>
        </div>

        {/* Tab Content */}
        {renderTabContent()}

        {/* Map Section */}
        <div className="p-4 flex flex-col flex-grow justify-end">
          {latitude && longitude ? (
            <PropertyMap 
              compLatitude={latitude} 
              compLongitude={longitude} 
              className="h-32"
            />
          ) : (
            <div className={`relative h-32 overflow-hidden rounded-lg ${themeClasses.mapBg}`}>
              <div className={`absolute inset-0 bg-gradient-to-br ${themeClasses.mapGradient}`}>
                {/* Simplified map representation */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">
                    S
                  </div>
                </div>
                <div className={`absolute right-2 bottom-2 rounded ${themeClasses.iconBg} px-2 py-1 text-xs font-medium ${themeClasses.text}`}>
                  Distance: {distance}
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
