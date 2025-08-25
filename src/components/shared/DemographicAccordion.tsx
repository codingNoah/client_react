import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/components/theme-provider";
import { DemographicHeader } from "@/modules/property-listing/components/demographic/components/DemographicHeader";
import { DemographicCharts } from "@/modules/property-listing/components/demographic/components/DemographicCharts";
import { RaceDistribution } from "@/modules/property-listing/components/demographic/components/RaceDistribution";
import { PopulationPyramid } from "@/modules/property-listing/components/demographic/components/PopulationPyramid";
import { RaceLoadingSkeleton, AgeLoadingSkeleton } from "@/modules/property-listing/components/demographic/components/LoadingSkeletons";
import { ErrorState } from "@/modules/property-listing/components/demographic/components/ErrorState";
import { useDemographicData } from "@/modules/property-listing/components/demographic/hooks/useDemographicData";

interface DemographicAccordionProps {
  title: string;
  defaultExpanded?: boolean;
  className?: string;
  onEditDemographics?: () => void;
}

export function DemographicAccordion({
  title,
  defaultExpanded = false,
  className = "",
  onEditDemographics,
}: DemographicAccordionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [includeDemographics, setIncludeDemographics] = useState(true);
  const isLargeScreen = useMediaQuery('(min-width: 1024px)');
  const isMediumScreen = useMediaQuery('(min-width: 768px)');
  const isMobile = useMediaQuery('(max-width: 767px)');
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const { data, showSkeletons, showErrors, loadDemographicData } = useDemographicData();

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
    badgeBg: isDarkMode ? 'bg-gray-700' : 'bg-gray-200',
    badgeText: isDarkMode ? 'text-gray-200' : 'text-gray-500',
    chevronColor: isDarkMode ? 'text-gray-300' : 'text-gray-600',
    chevronHover: isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200',
    switchBg: isDarkMode ? 'bg-gray-600' : 'bg-gray-200',
    switchChecked: isDarkMode ? 'bg-blue-600' : 'bg-blue-600',
  };

  const toggleExpanded = () => setIsExpanded(!isExpanded);

  // Responsive layout configuration for demographic content
  const getMainLayout = () => {
    if (isLargeScreen) {
      return {
        container: "flex flex-wrap gap-4",
        leftColumn: "flex flex-col self-start gap-4 w-[59%]",
        rightColumn: "flex-grow"
      };
    } else if (isMediumScreen) {
      return {
        container: "grid grid-cols-1 gap-4",
        leftColumn: "flex flex-col gap-4",
        rightColumn: "flex flex-col gap-4"
      };
    } else {
      return {
        container: "flex flex-col gap-4",
        leftColumn: "flex flex-col gap-4",
        rightColumn: "flex flex-col gap-4"
      };
    }
  };

  const layout = getMainLayout();

  return (
    <div className={`border ${themeClasses.accordionBorder} rounded-lg overflow-hidden ${className}`}>
      {/* Accordion Header */}
      <div className={`w-full px-4 py-3 ${themeClasses.accordionBg} ${themeClasses.accordionHover} transition-colors flex items-center justify-between`}>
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
        </div>

        {/* Right side: Toggle and Edit Button */}
        <div className="flex items-center gap-4">
          {/* Include Toggle */}
          <div className="flex items-center gap-2">
            <Label 
              htmlFor={`include-${title.toLowerCase().replace(/\s+/g, '-')}`}
              className={`text-sm ${themeClasses.textSecondary} font-medium`}
            >
              Include 
            </Label>
            <Switch
              id={`include-${title.toLowerCase().replace(/\s+/g, '-')}`}
              checked={includeDemographics}
              onCheckedChange={setIncludeDemographics}
            />
          </div>
        </div>
      </div>

      {/* Accordion Content */}
      {isExpanded && includeDemographics && data && (
        <div className={`border-t ${themeClasses.accordionContentBorder} ${themeClasses.accordionContentBg}`}>
          <div className="p-4">
            {/* Demographic Content */}
            <div className="space-y-4">
              {/* Header Section */}
              <DemographicHeader data={data} />

              {/* Main Content - Responsive Layout */}
              <main className={layout.container}>
                <div className={layout.leftColumn}>
                  {/* Population Trends Chart */}
                  <DemographicCharts data={data} />

                  {/* Race Distribution Section */}
                  <section className={`${themeClasses.accordionContentBorder} ${themeClasses.accordionContentBg} rounded-2xl border border-solid p-4 relative`}>
                    {showSkeletons ? (
                      <RaceLoadingSkeleton />
                    ) : showErrors ? (
                      <ErrorState 
                        message="Failed to load race data" 
                        onRetry={loadDemographicData}
                      />
                    ) : (
                      <RaceDistribution data={data} />
                    )}
                  </section>
                </div>

                {/* Population by Age Section */}
                <section className={`${themeClasses.accordionContentBorder} ${themeClasses.accordionContentBg} rounded-2xl border border-solid p-4 relative ${layout.rightColumn}`}>
                  <h2 className={`text-xl font-medium ${themeClasses.text} text-start`}>Population by Age</h2>

                  {showSkeletons ? (
                    <AgeLoadingSkeleton />
                  ) : showErrors ? (
                    <ErrorState 
                      message="Failed to load age data" 
                      onRetry={loadDemographicData}
                    />
                  ) : (
                    <PopulationPyramid data={data} />
                  )}
                </section>
              </main>
            </div>
          </div>
        </div>
      )}

      {/* Show message when expanded but toggle is off */}
      {isExpanded && !includeDemographics && (
        <div className={`border-t ${themeClasses.accordionContentBorder} ${themeClasses.accordionExcludedBg}`}>
          <div className="p-4 text-center">
            <p className={`text-sm ${themeClasses.textMuted}`}>
              {title} are currently excluded from the report
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default DemographicAccordion;
