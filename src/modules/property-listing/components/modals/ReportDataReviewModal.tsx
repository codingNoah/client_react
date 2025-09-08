"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import PropertyAccordion from "@/components/shared/PropertyAccordion";
import DemographicAccordion from "@/components/shared/DemographicAccordion";
import {
  PINNED_SOLD_COMPS,
  PINNED_SHORT_TERM_RENTAL,
  PINNED_COLIVING,
  PINNED_LONG_TERM_RENTAL,
  PINNED_AFFORDABLE_HOUSING,
} from "@/modules/property-listing/lib/propertyDetailData";
import { useTheme } from "@/components/theme-provider";
import { useMediaQuery } from "@/hooks/useMediaQuery";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payload?: { propertyId?: string } | null;
};

export default function ReportDataReviewModal({
  open,
  onOpenChange,
}: Props) {
  const { theme } = useTheme();
  const isMobile = useMediaQuery('(max-width: 767px)');
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const themeClasses = {
    modalBg: isDarkMode ? 'bg-gray-900' : 'bg-white',
    modalBorder: isDarkMode ? 'border-gray-700' : 'border-gray-200',
    text: isDarkMode ? 'text-gray-100' : 'text-gray-900',
    textSecondary: isDarkMode ? 'text-gray-300' : 'text-gray-600',
    headerBg: isDarkMode ? 'bg-gray-800' : 'bg-gray-50',
    headerBorder: isDarkMode ? 'border-gray-700' : 'border-gray-200',
  };

  const handleEditComps = (compType: string) => {
    console.log(`Edit Comps clicked for: ${compType}`);
    // TODO: Implement edit comps functionality
  };

  const handleEditDemographics = () => {
    console.log('Edit Demographics clicked');
    // TODO: Implement edit demographics functionality
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        showCloseButton={false}
        className={`${isMobile 
          ? 'h-[100dvh] max-h-[100dvh] w-full max-w-[100vw] p-0' 
          : 'min-w-[70vw] md:max-w-[90vw] lg:max-w-5xl max-h-[90vh] min-h-[60vh] sm:px-3 p-2'
        } flex flex-col ${themeClasses.modalBg} ${themeClasses.modalBorder}`}
      >
        <DialogHeader className={`flex flex-row items-center justify-between ${isMobile ? 'py-4 px-6' : 'py-2 px-4'} ${themeClasses.headerBg} ${themeClasses.headerBorder} border-b rounded-t-lg flex-shrink-0`}>
          <DialogTitle className={`font-semibold ${isMobile ? 'text-base' : 'sm:text-xl'} ${themeClasses.text}`}>
            Report Data Preview
          </DialogTitle>
          <div className="flex items-center gap-1">
            <Button 
              className={`bg-blue-600 hover:bg-blue-700 text-white ${isMobile ? 'text-xs px-2 py-1 h-7' : ''}`}
            >
              Generate Report
            </Button>
            <DialogClose asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className={`${isMobile ? 'h-7 w-7 p-1' : 'h-8 w-8 p-1'} ${themeClasses.textSecondary} hover:bg-gray-200 dark:hover:bg-gray-700`}
              >
                <X className={`${isMobile ? 'h-4 w-4' : 'h-5 w-5'}`} />
              </Button>
            </DialogClose>
          </div>
        </DialogHeader>
        
        {/* Modal Body with Accordions - Scrollable */}
        <div className={`flex-1 overflow-y-auto ${isMobile ? 'px-2' : 'p-4'} modal-scrollbar`}>
          <div className="space-y-4 pb-4">
            {/* Sold Comps Accordion */}
            <PropertyAccordion
              title="Sold Comps"
              comps={PINNED_SOLD_COMPS}
              defaultExpanded={true}
              onEditComps={() => handleEditComps("Sold Comps")}
            />
            
            {/* Short Term Rental Accordion */}
            <PropertyAccordion
              title="Short Term Rental"
              comps={PINNED_SHORT_TERM_RENTAL}
              onEditComps={() => handleEditComps("Short Term Rental")}
            />
            
            {/* Co-Living Accordion */}
            <PropertyAccordion
              title="Co-Living"
              comps={PINNED_COLIVING}
              onEditComps={() => handleEditComps("Co-Living")}
            />
            
            {/* Long Term Rental Accordion */}
            <PropertyAccordion
              title="Long Term Rental"
              comps={PINNED_LONG_TERM_RENTAL}
              onEditComps={() => handleEditComps("Long Term Rental")}
            />
            
            {/* Affordable Housing Accordion */}
            <PropertyAccordion
              title="Affordable Housing"
              comps={PINNED_AFFORDABLE_HOUSING}
              onEditComps={() => handleEditComps("Affordable Housing")}
            />

            {/* Demographics Accordion */}
            <DemographicAccordion
              title="Demographics"
              defaultExpanded={false}
              onEditDemographics={handleEditDemographics}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
