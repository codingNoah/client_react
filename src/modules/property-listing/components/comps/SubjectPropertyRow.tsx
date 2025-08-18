import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import CompPinIcon from "@/assets/icons/pin.svg?react"
import type { ExtendedComp } from "../../lib/propertyDetailType"


interface PropertyRowProps {
  property: ExtendedComp
}

export default function SubjectPropertyRow({ property }: PropertyRowProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  const themeClasses = {
    cardBg: isDarkMode ? 'bg-blue-900/20' : 'bg-blue-50',
    cardBorder: isDarkMode ? 'border-blue-600/40' : 'border-[#1179EC]',
    text: isDarkMode ? 'text-gray-100' : 'text-gray-900',
    textSecondary: isDarkMode ? 'text-gray-300' : 'text-gray-600',
    textMuted: isDarkMode ? 'text-gray-400' : 'text-gray-500',
    hoverBg: isDarkMode ? 'hover:bg-blue-900/30' : 'hover:bg-blue-100',
    badgeBg: isDarkMode ? 'bg-blue-600' : 'bg-blue-500',
    badgeText: isDarkMode ? 'text-white' : 'text-white',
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

  return (
    <div className={`${themeClasses.cardBg} ${themeClasses.cardBorder} border-2 rounded-lg shadow-sm mb-2 overflow-hidden`}>
      <div
        className={`flex items-center p-4 cursor-pointer ${themeClasses.hoverBg} transition-colors min-w-0 gap-4`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {/* Property Image - Larger size for subject property */}
        <div className="flex-1 relative">
          <img
            src={property.imageUrl || "/placeholder.svg"}
            alt={property.address}
            className="w-[107px] h-16 object-cover rounded"
          />
        </div>

        {/* Address */}
        <div className="flex-1 w-48 min-w-0">
          <div className={`font-medium ${themeClasses.text} text-center text-sm`}>{property.address}</div>
        </div>

        {/* Status */}
        <div className={`flex-1 flex-grow w-20 text-sm ${themeClasses.textSecondary} text-center`}>
          {property.status}
        </div>

        {/* Property Type - made more prominent */}
        <div className={`flex-1 flex-grow w-28 text-sm ${themeClasses.text} ${themeClasses.textSecondary} truncate text-center`}>Single Family</div>

        {/* Bedrooms */}
        <div className={`flex-1 flex-grow w-12 text-sm ${themeClasses.textSecondary} text-center`}>{property.beds}</div>

        {/* Bathrooms */}
        <div className={`flex-1 flex-grow w-12 text-sm ${themeClasses.textSecondary} text-center`}>{property.baths}</div>

        {/* Square Footage */}
        <div className={`flex-1 flex-grow w-16 text-sm ${themeClasses.textSecondary} text-center`}>
          {formatNumber(property.sqft)}
        </div>

        {/* Lot Size */}
        <div className={`flex-1 flex-grow w-16 text-sm ${themeClasses.textSecondary} text-center`}>
          {property.lotSize}
        </div>

        {/* Year Built */}
        <div className={`flex-1 flex-grow w-16 text-sm ${themeClasses.textSecondary} text-center`}>{property.yearBuilt}</div>

        {/* Current Price */}
        <div className={`flex-1 flex-grow w-24 text-sm ${themeClasses.textSecondary} text-center`}>
          {formatPrice(property.price)}
        </div>

        {/* Original Price (if different) */}
        <div className={`flex-1 w-24 text-sm ${themeClasses.textSecondary} text-center`}>
          {formatPrice(property.price)}
        </div>

        {/* Distance */}        
        <div className="flex-1 flex-grow">
          <div className={`px-1 py-1 rounded-full ${themeClasses.cardBorder} border text-xs ${themeClasses.text}`}>
            Subject Property            
          </div>
        </div>

        {/* Subject Property Badge */}
        <div className={`text-sm ${themeClasses.textSecondary} text-center flex justify-center`}>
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
