import React, { useState } from "react";
import { ChevronDown, ChevronRight, Edit3 } from "lucide-react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { PropertyCard } from "@/modules/property-listing/components/comps/PropertyCard";
import PropertyRow from "@/modules/property-listing/components/comps/PropertyRow";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { ExtendedComp } from "@/modules/property-listing/lib/propertyDetailType";
import AvgStats from "@/modules/property-listing/components/comps/AvgStats";
import { useTheme } from "@/components/theme-provider";

interface PropertyAccordionProps {
  title: string;
  comps: ExtendedComp[];
  defaultExpanded?: boolean;
  className?: string;
  onEditComps?: () => void;
}

export function PropertyAccordion({
  title,
  comps,
  defaultExpanded = false,
  className = "",
  onEditComps,
}: PropertyAccordionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [includeComps, setIncludeComps] = useState(true);
  const isTablet = useMediaQuery('(max-width: 1023px)');
  const isMobile = useMediaQuery('(max-width: 767px)');
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const themeClasses = {
    accordionBg: isDarkMode ? 'bg-gray-800' : 'bg-gray-50',
    accordionHover: isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100',
    accordionBorder: isDarkMode ? 'border-gray-700' : 'border-gray-200',
    accordionContentBg: isDarkMode ? 'bg-gray-900' : 'bg-white',
    accordionContentBorder: isDarkMode ? 'border-gray-700' : 'border-gray-200',
    accordionExcludedBg: isDarkMode ? 'bg-gray-800' : 'bg-gray-50',
    text: isDarkMode ? 'text-gray-100' : 'text-gray-900',
    textSecondary: isDarkMode ? 'text-gray-300' : 'text-gray-600',
    textMuted: isDarkMode ? 'text-gray-400' : 'text-gray-500',
    badgeBg: isDarkMode ? 'bg-gray-700' : 'bg-blue-100',
    badgeText: isDarkMode ? 'text-gray-200' : 'text-blue-600',
    chevronColor: isDarkMode ? 'text-gray-300' : 'text-gray-600',
    chevronHover: isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200',
    switchBg: isDarkMode ? 'bg-gray-600' : 'bg-gray-200',
    switchChecked: isDarkMode ? 'bg-blue-600' : 'bg-blue-600',
  };

  const toggleExpanded = () => setIsExpanded(!isExpanded);

  return (
    <div className={`border ${themeClasses.accordionBorder} rounded-lg overflow-hidden ${className}`}>
      {/* Accordion Header */}
      <div className={`w-full ${isMobile ? 'px-3 py-2' : 'px-4 py-3'} ${themeClasses.accordionBg} ${themeClasses.accordionHover} transition-colors flex items-center justify-between`}>
        {/* Left side: Chevron and Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleExpanded}
            className={`flex items-center justify-center w-6 h-6 ${themeClasses.chevronHover} rounded transition-colors`}
          >
            {isExpanded ? (
              <ChevronDown className={`h-4 w-4 ${themeClasses.chevronColor}`} />
            ) : (
              <ChevronRight className={`h-4 w-4 ${themeClasses.chevronColor}`} />
            )}
          </button>
          <span className={`font-semibold ${themeClasses.text} ${isMobile ? 'text-xs' : 'md:text-base text-xs'}`}>{title}</span>
          <span className={`${isMobile ? 'text-xs px-1.5 py-0.5' : 'md:text-sm text-xs md:px-2 md:py-1 px-1 py-0.5'} ${themeClasses.badgeText} ${themeClasses.badgeBg} rounded-full`}>
            {comps.length}
          </span>
        </div>

        {/* Right side: Toggle and Edit Button */}
        <div className={`flex items-center ${isMobile ? 'gap-2' : 'gap-4'}`}>
          {/* Include Toggle */}
          <div className="flex items-center gap-2">
            <Label 
              htmlFor={`include-${title.toLowerCase().replace(/\s+/g, '-')}`}
              className={`${isMobile ? 'text-xs' : 'text-sm'} ${themeClasses.textSecondary} font-medium`}
            >
              {isMobile ? 'Include' : `Include ${title}`}
            </Label>
            <Switch
              id={`include-${title.toLowerCase().replace(/\s+/g, '-')}`}
              checked={includeComps}
              onCheckedChange={setIncludeComps}
            />
          </div>

          {/* Edit Comps Button */}
          {isMobile ? (
            <Button
              variant="outline"
              size="sm"
              onClick={onEditComps}
              className="p-1.5 bg-blue-100 hover:bg-blue-200 border-0 shadow-none"
            >
              <Edit3 className="h-3.5 w-3.5 text-blue-600" />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={onEditComps}
              className="bg-[#E6F0FF] rounded-xl hover:bg-[#D0E1FF] text-[#0066FF]"
            >
              Edit Comps
            </Button>
          )}
        </div>
      </div>

      {/* Accordion Content */}
      {isExpanded && includeComps && (
        <div className={`border-t ${themeClasses.accordionContentBorder} ${themeClasses.accordionContentBg}`}>
          {/* Zip Code Stats */}
          <div className="pt-2 px-4">
            <AvgStats />
          </div>
          <div className="p-4">
            {/* Property Content */}
            <div className="space-y-4">
              {isTablet ? (
                // Tablet/Desktop: Use PropertyRow layout
                <div className="space-y-2">
                  {comps.map((comp, idx) => (
                    <PropertyRow
                      key={`${comp.address}-${idx}`}
                      property={comp}
                      rank={idx}
                      backgroundColor={{
                        light: idx % 2 === 0 ? 'bg-gray-50' : 'bg-white',
                        dark: idx % 2 === 0 ? 'bg-gray-800' : 'bg-gray-900'
                      }}
                      borderColor={{
                        light: idx % 2 === 0 ? 'border-gray-200' : 'border-gray-300',
                        dark: idx % 2 === 0 ? 'border-gray-700' : 'border-gray-600'
                      }}
                    />
                  ))}
                </div>
              ) : (
                // Mobile: Use PropertyCard grid layout
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {comps.map((comp, idx) => (
                    <PropertyCard
                      key={`${comp.address}-${idx}`}
                      {...comp}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Show message when expanded but toggle is off */}
      {isExpanded && !includeComps && (
        <div className={`border-t ${themeClasses.accordionContentBorder} ${themeClasses.accordionExcludedBg}`}>
          <div className="p-4 text-center">
            <p className={`text-sm ${themeClasses.textMuted}`}>
              {title} comps are currently excluded from the report
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default PropertyAccordion;
