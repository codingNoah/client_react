import { useState } from "react"
import { ChevronDown, Home, MapPin, Copy, Check } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import CompPinIcon from "@/assets/icons/pin.svg?react"
import ReiBedIcon from "@/assets/icons/bed.svg?react"
import ReiBathIcon from "@/assets/icons/bath.svg?react"
import ReiSqFtIcon from "@/assets/icons/sqft.svg?react"
import ReiBuiltIcon from "@/assets/icons/year_built.svg?react"
import ReiCarIcon from "@/assets/icons/car.svg?react"
import ReiDollarIcon from "@/assets/icons/dollar.svg?react"
import { S3Image } from "@/components/shared/S3Image"
import type { ExtendedComp } from "../../lib/propertyDetailType"

interface PropertyRowProps {
  property: ExtendedComp
  rank: number
  onPinToggle: () => void
  borderColor?: {
    light: string
    dark: string
  }
  backgroundColor?: {
    light: string
    dark: string
  }
}

export default function PropertyRow({ 
  property, 
  rank, 
  onPinToggle,
  borderColor,
  backgroundColor 
}: PropertyRowProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(property.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
    } catch (err) {
      console.error('Failed to copy address:', err);
    }
  };
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const isTablet = useMediaQuery('(max-width: 1023px)');
  const isMobile = useMediaQuery('(max-width: 767px)');
  
  const themeClasses = {
    cardBg: backgroundColor 
      ? (isDarkMode ? backgroundColor.dark : backgroundColor.light)
      : (isDarkMode ? 'bg-gray-800' : 'bg-white'),
    cardBorder: borderColor 
      ? (isDarkMode ? borderColor.dark : borderColor.light)
      : (isDarkMode ? 'border-gray-700' : 'border-gray-200'),
    text: isDarkMode ? 'text-gray-100' : 'text-gray-900',
    textSecondary: isDarkMode ? 'text-gray-300' : 'text-gray-600',
    textMuted: isDarkMode ? 'text-gray-400' : 'text-gray-500',
    hoverBg: backgroundColor 
      ? (isDarkMode ? 'hover:bg-gray-700/50' : 'hover:bg-gray-100/50')
      : (isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'),
    badgeText: isDarkMode ? 'text-white' : 'text-gray-500',
    badgeBorder: isDarkMode ? 'border-gray-700' : 'border-gray-400',
    pinBg: isDarkMode ? 'bg-blue-600/80' : 'bg-blue-500/90',
    pinIcon: isDarkMode ? 'text-white' : 'text-white',
    statusColors: {
      Active: isDarkMode ? 'text-green-400' : 'text-green-600',
      Sold: isDarkMode ? 'text-red-400' : 'text-red-600',
      Pending: isDarkMode ? 'text-orange-400' : 'text-orange-600',
    },
    iconColor: isDarkMode ? 'text-white' : 'text-gray-600 stroke-gray-600',
    iconBg: isDarkMode ? 'bg-gray-700' : 'bg-white',
    iconText: isDarkMode ? 'text-white' : 'text-white',
  }


  const formatPrice = (price: string) => {
    const numericPrice = price.replace(/[^0-9]/g, '')
    if (numericPrice) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(parseInt(numericPrice))
    }
    return price
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num)
  }

  // Mobile view layout
  if (isMobile) {
    return (
      <div className={`${themeClasses.cardBg} ${themeClasses.cardBorder} border overflow-hidden mb-2 rounded-lg`}>
        {/* First Row: Rank, Image, Card Header */}
        <div className="flex items-center p-3 gap-2 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
          {/* Rank Column */}
          <div className="flex-shrink-0">
            <div className={`w-5 h-5 ${themeClasses.badgeBorder} ${themeClasses.badgeText} border-solid border text-xs font-medium rounded-lg flex items-center justify-center`}>
              {rank + 1}
            </div>
          </div>

          {/* Image Column */}
          <div className="flex-shrink-0">
            <div className="w-16 h-12 relative">
              <S3Image
                s3Key={property.imageS3Key}
                variant="property"
                alt={property.address}
                className="w-16 h-12 object-cover rounded"
              />
              <div className="absolute -top-1 -left-1 z-10">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onPinToggle();
                  }}
                  className={`rounded-[6px] ${property.pinned ? 'bg-blue-600' : themeClasses.iconBg} p-1 hover:opacity-80 transition-opacity`}
                >
                  <CompPinIcon className={`w-4 h-4 ${property.pinned ? 'text-white' : themeClasses.iconColor}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Card Header Column */}
          <div className="flex-1 min-w-0">
            {/* Top: Address */}
            <div 
              className={`flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity mb-2`}
              onClick={(e) => {
                e.stopPropagation();
                copyToClipboard();
              }}
              title="Click to copy address"
            >
              <div className={`font-semibold ${themeClasses.text} text-base truncate`}>
                {property.address}
              </div>
              {copied ? (
                <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
              ) : (
                <Copy className="w-4 h-4 text-gray-400 flex-shrink-0" />
              )}
            </div>
            {/* Bottom: Status + Listing Price */}
            <div className="flex items-center gap-3">
              <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                property.status === 'Active' ? 'bg-green-100 text-green-800' :
                property.status === 'Sold' ? 'bg-red-100 text-red-800' :
                property.status === 'Pending' ? 'bg-orange-100 text-orange-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {property.status}
              </div>
              <div className={`font-bold ${themeClasses.text} text-lg`}>
                {formatPrice(property.price)}
              </div>
            </div>
          </div>
        </div>

        {/* Second Row: Main Content Grid */}
        <div className="px-3 pb-3" onClick={() => setIsExpanded(!isExpanded)}>
          <div className="grid grid-cols-3 gap-2">
            <div className="flex gap-1">
              <ReiBedIcon className={`w-4 h-4 ${themeClasses.iconColor}`} />
              <span className={`${themeClasses.textSecondary} text-xs`}>{property.beds} beds</span>
            </div>
            <div className="flex gap-1">
              <ReiBathIcon className={`w-4 h-4 ${themeClasses.iconColor}`} />
              <span className={`${themeClasses.textSecondary} text-xs`}>{property.baths} baths</span>
            </div>
            <div className="flex gap-1">
              <ReiSqFtIcon className={`w-4 h-4 ${themeClasses.iconColor}`} />
              <span className={`${themeClasses.textSecondary} text-xs`}>{formatNumber(property.sqft)} sqft</span>
            </div>
            <div className="flex gap-1">
              <MapPin className={`w-4 h-4 ${themeClasses.iconColor}`} />
              <span className={`${themeClasses.textSecondary} text-xs`}>{property.distance}</span>
            </div>            
            <div className="flex gap-1">
              <ReiCarIcon className={`w-4 h-4 ${themeClasses.iconColor}`} />
              <span className={`${themeClasses.textSecondary} text-xs`}>{property.carSpaces} car</span>
            </div>
            <div className="flex gap-1">
              <ReiBuiltIcon className={`w-4 h-4 ${themeClasses.iconColor}`} />
              <span className={`${themeClasses.textSecondary} text-xs`}>{property.yearBuilt}</span>
            </div>            
            <div className="flex gap-1">
              <ReiDollarIcon className={`w-4 h-4 ${themeClasses.iconColor}`} />
              <span className={`${themeClasses.textSecondary} text-xs`}>{formatPrice(property.price)}</span>
            </div>
            <div className="flex gap-1 col-span-2">
              <Home className={`w-4 h-4 ${themeClasses.iconColor}`} />
              <span className={`${themeClasses.textSecondary} text-xs`}>Single Family</span>
            </div>            
          </div>
        </div>

        {/* Third Row: Map Button and Chevron */}
        <div className="flex items-center justify-between px-3 pb-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              console.log('Map button clicked - modal will open here');
            }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg ${themeClasses.iconBg} ${themeClasses.iconText} hover:opacity-80 transition-opacity`}
          >
            <MapPin className="w-4 h-4" />
            <span className="text-xs">View Map</span>
          </button>
          <ChevronDown
            className={`w-5 h-5 ${themeClasses.textMuted} transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
            onClick={() => setIsExpanded(!isExpanded)}
          />
        </div>

        {/* Expanded Content */}
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${
            isExpanded ? "max-h-32 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className={`px-4 pb-4 pt-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} ${themeClasses.cardBorder} border-t`}>
            <p className={`${themeClasses.textSecondary} text-sm`}>Details will go here...</p>
          </div>
        </div>
      </div>
    );
  }

  // Tablet view layout
  if (isTablet) {
    return (
      <div className={`${themeClasses.cardBg} ${themeClasses.cardBorder} border overflow-hidden mb-2 rounded-lg`}>
        <div
          className={`flex items-start p-4 cursor-pointer ${themeClasses.hoverBg} transition-colors gap-3`}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {/* Rank Column */}
          <div className="flex-shrink-0">
            <div className={`w-8 h-8 ${themeClasses.badgeBorder} ${themeClasses.badgeText} border-solid border text-xs font-medium rounded-lg flex items-center justify-center`}>
              {rank + 1}
            </div>
          </div>

          {/* Image Column */}
          <div className="flex-shrink-0">
            <div className="w-20 h-16 relative">
              <S3Image
                s3Key={property.imageS3Key}
                variant="property"
                alt={property.address}
                className="w-20 h-16 object-cover rounded"
              />
              <div className="absolute -top-2 -left-2 z-10">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onPinToggle();
                  }}
                  className={`rounded-[6px] ${property.pinned ? 'bg-blue-600' : themeClasses.iconBg} p-1 hover:opacity-80 transition-opacity`}
                >
                  <CompPinIcon className={`w-4 h-4 ${property.pinned ? 'text-white' : themeClasses.iconColor}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Main Content Column */}
          <div className="flex-1 min-w-0 relative">
            {/* Top Row: Address, Status, and Price */}
            <div className="flex justify-between items-start mb-3">
              <div 
                className={`flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity flex-1 mr-4`}
                onClick={(e) => {
                  e.stopPropagation();
                  copyToClipboard();
                }}
                title="Click to copy address"
              >
                <div className={`font-semibold ${themeClasses.text} text-base truncate`}>
                  {property.address}
                </div>
                {copied ? (
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                ) : (
                  <Copy className="w-4 h-4 text-gray-400 flex-shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-4">
                {/* Status Chip */}
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  property.status === 'Active' ? 'bg-green-100 text-green-800' :
                  property.status === 'Sold' ? 'bg-red-100 text-red-800' :
                  property.status === 'Pending' ? 'bg-orange-100 text-orange-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {property.status}
                </div>
                {/* Listing Price */}
                <div className={`font-bold ${themeClasses.text} text-lg flex-shrink-0`}>
                  {formatPrice(property.price)}
                </div>
              </div>
            </div>

            {/* Bottom Row: Property Details */}
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              <div className="flex items-center gap-2">
                <ReiBedIcon className={`w-4 h-4 ${themeClasses.iconColor}`} />
                <span className={`${themeClasses.textSecondary} text-sm`}>{property.beds} beds</span>
              </div>
              <div className="flex items-center gap-2">
                <ReiBathIcon className={`w-4 h-4 ${themeClasses.iconColor}`} />
                <span className={`${themeClasses.textSecondary} text-sm`}>{property.baths} baths</span>
              </div>
              <div className="flex items-center gap-2">
                <ReiSqFtIcon className={`w-4 h-4 ${themeClasses.iconColor}`} />
                <span className={`${themeClasses.textSecondary} text-sm`}>{formatNumber(property.sqft)} sqft</span>
              </div>
              <div className="flex items-center gap-2">
                <ReiBuiltIcon className={`w-4 h-4 ${themeClasses.iconColor}`} />
                <span className={`${themeClasses.textSecondary} text-sm`}>{property.yearBuilt}</span>
              </div>
              <div className="flex items-center gap-2">
                <ReiCarIcon className={`w-4 h-4 ${themeClasses.iconColor}`} />
                <span className={`${themeClasses.textSecondary} text-sm`}>{property.carSpaces} car</span>
              </div>
              <div className="flex items-center gap-2">
                <Home className={`w-4 h-4 ${themeClasses.iconColor}`} />
                <span className={`${themeClasses.textSecondary} text-sm`}>Single Family</span>
              </div>
              <div className="flex items-center gap-2">
                <ReiDollarIcon className={`w-4 h-4 ${themeClasses.iconColor}`} />
                <span className={`${themeClasses.textSecondary} text-sm`}>{formatPrice(property.price)} ARV</span>
              </div>
            </div>
            {/* Map Button - Bottom Right */}
            <div className="flex justify-end absolute bottom-0 -right-8">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  console.log('Map button clicked - modal will open here');
                }}
                className={`flex items-center gap-2 px-2 py-1 rounded-lg ${themeClasses.iconBg} ${themeClasses.iconText} hover:opacity-80 transition-opacity`}
              >
                <MapPin className="w-3 h-3" />
                <span className="text-xs">View Map</span>
              </button>
            </div>
          </div>

          {/* Chevron Column */}
          <div className="flex-shrink-0">
            <ChevronDown
              className={`w-5 h-5 ${themeClasses.textMuted} transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
            />
          </div>
        </div>

        {/* Expanded Content */}
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${
            isExpanded ? "max-h-32 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className={`px-4 pb-4 pt-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} ${themeClasses.cardBorder} border-t`}>
            <p className={`${themeClasses.textSecondary} text-sm`}>Details will go here...</p>
          </div>
        </div>
      </div>
    );
  }

  // Desktop view layout (existing code)
  return (
    <div className={`${themeClasses.cardBg} ${themeClasses.cardBorder} border overflow-hidden mb-0`}>
      <div
        className={`flex items-center p-4 cursor-pointer ${themeClasses.hoverBg} transition-colors min-w-0 gap-4 w-full`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {/* Rank Column */}
        <div className="min-w-0 flex justify-center">
          <div className={`w-6 h-6 ${themeClasses.badgeBorder} ${themeClasses.badgeText} border-solid border-1 text-gray-500 text-xs font-medium rounded-lg flex items-center justify-center`}>
            {rank + 1}
          </div>
        </div>

        {/* Image Column */}
        <div className="min-w-0 flex justify-center">
          <div className="w-16 h-12 relative">
            <S3Image
              s3Key={property.imageS3Key}
              variant="property"
              alt={property.address}
              className="w-16 h-12 object-cover rounded"
            />
            {/* Pin Icon Overlay - positioned above and slightly to the left like in the image */}
            <div className="absolute -top-2 -left-1 z-10">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onPinToggle();
                }}
                className={`rounded-[6px] ${property.pinned ? 'bg-blue-600' : themeClasses.iconBg} p-1 hover:opacity-80 transition-opacity`}
              >
                <CompPinIcon className={`w-4 h-4 ${property.pinned ? 'text-white' : themeClasses.iconColor}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Address Column */}
        <div className="flex-1 min-w-0">
          <div 
            className={`flex items-center justify-center gap-2 cursor-pointer hover:opacity-80 transition-opacity`}
            onClick={(e) => {
              e.stopPropagation();
              copyToClipboard();
            }}
            title="Click to copy address"
          >
            <div className={`font-medium ${themeClasses.text} text-sm text-center`}>{property.address}</div>
            {copied ? (
              <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
            ) : (
              <Copy className="w-4 h-4 text-gray-400 flex-shrink-0" />
            )}
          </div>
        </div>

        {/* Status */}
        <div className={`flex-1 min-w-0 text-sm ${themeClasses.textSecondary} text-center`}>
          {property.status}
        </div>

        {/* Property Type - made more prominent */}
        <div className={`flex-1 min-w-0 text-sm ${themeClasses.text} ${themeClasses.textSecondary} truncate text-center`}>Single Family</div>

        {/* Bedrooms */}
        <div className={`flex-1 min-w-0 text-sm ${themeClasses.textSecondary} text-center`}>{property.beds}</div>

        {/* Bathrooms */}
        <div className={`flex-1 min-w-0 text-sm ${themeClasses.textSecondary} text-center`}>{property.baths}</div>

        {/* Square Footage */}
        <div className={`flex-1 min-w-0 text-sm ${themeClasses.textSecondary} text-center`}>
          {formatNumber(property.sqft)}
        </div>

        {/* Lot Size */}
        <div className={`flex-1 min-w-0 text-sm ${themeClasses.textSecondary} text-center`}>
          {property.lotSize}
        </div>

        {/* Year Built */}
        <div className={`flex-1 min-w-0 text-sm ${themeClasses.textSecondary} text-center`}>{property.yearBuilt}</div>

        {/* Current Price */}
        <div className={`flex-1 min-w-0 text-sm ${themeClasses.textSecondary} text-center`}>
          {formatPrice(property.price)}
        </div>

        {/* Original Price (if different) */}
        <div className={`flex-1 min-w-0 text-sm ${themeClasses.textSecondary} text-center`}>
          {formatPrice(property.price)}
        </div>

        {/* Distance */}
        <div className={`flex-1 min-w-0 text-sm ${themeClasses.textSecondary} text-center`}>{property.distance}</div>

        {/* Chevron */}
        <div className="min-w-0 flex justify-center">
          <ChevronDown
            className={`w-4 h-4 ${themeClasses.textMuted} transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
          />
        </div>
      </div>

      {/* Expanded Content */}
      <div
        className={`transition-all duration-300 ease-in-out overflow-hidden ${
          isExpanded ? "max-h-32 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className={`px-4 pb-4 pt-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} ${themeClasses.cardBorder} border-t`}>
          <p className={`${themeClasses.textSecondary} text-sm`}>Details will go here...</p>
        </div>
      </div>


    </div>
  )
}