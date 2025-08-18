import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import CompPinIcon from "@/assets/icons/pin.svg?react"
import type { ExtendedComp } from "../../lib/propertyDetailType"


interface PropertyRowProps {
  property: ExtendedComp
  rank: number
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
  borderColor,
  backgroundColor 
}: PropertyRowProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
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
    pinBg: isDarkMode ? 'bg-gray-500' : 'bg-white',
    pinIcon: isDarkMode ? 'text-white' : 'text-blue-500',
    statusColors: {
      Active: isDarkMode ? 'text-green-400' : 'text-green-600',
      Sold: isDarkMode ? 'text-red-400' : 'text-red-600',
      Pending: isDarkMode ? 'text-orange-400' : 'text-orange-600',
    }
  }

  const getStatusColor = (status: string) => {
    return themeClasses.statusColors[status as keyof typeof themeClasses.statusColors] || themeClasses.textSecondary
  }

  const formatPrice = (price: string) => {
    // Remove any non-numeric characters and format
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
  const imageUrl =
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=1600&auto=format&fit=crop";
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
            <img
              src={imageUrl}
              alt={property.address}
              className="w-16 h-12 object-cover rounded"
            />
            {/* Pin Icon Overlay - positioned above and slightly to the left like in the image */}
            <div className="absolute -top-2 -left-1 z-10">
              <div className={`rounded-full ${themeClasses.pinBg} shadow-sm`}>
                <CompPinIcon className={`w-4 h-4 ${themeClasses.pinIcon}`} />
              </div>
            </div>
          </div>
        </div>

        {/* Address Column */}
        <div className="flex-1 min-w-0">
          <div className={`font-medium ${themeClasses.text} text-sm text-center`}>{property.address}</div>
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
