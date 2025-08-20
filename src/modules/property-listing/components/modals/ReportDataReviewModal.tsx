"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import PropertyAccordion from "@/components/shared/PropertyAccordion";
import {
  PINNED_SOLD_COMPS,
  PINNED_SHORT_TERM_RENTAL,
  PINNED_COLIVING,
  PINNED_LONG_TERM_RENTAL,
  PINNED_AFFORDABLE_HOUSING,
} from "@/modules/property-listing/lib/propertyDetailData";
import { useTheme } from "@/components/theme-provider";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payload?: { propertyId?: string } | null;
};

export default function ReportDataReviewModal({
  open,
  onOpenChange,
  payload,
}: Props) {
  const { theme } = useTheme();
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`min-w-[70vw] md:max-w-[90vw] lg:max-w-4xl max-h-[90vh] min-h-[60vh] sm:p-6 p-2 flex flex-col ${themeClasses.modalBg} ${themeClasses.modalBorder}`}>
        <DialogHeader className={`flex flex-row items-center justify-between py-2 px-4 ${themeClasses.headerBg} ${themeClasses.headerBorder} border-b rounded-t-lg flex-shrink-0`}>
          <DialogTitle className={`font-semibold sm:text-xl ${themeClasses.text}`}>
            Report Data Preview
          </DialogTitle>
          <div className="flex items-center gap-3">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              Generate Report
            </Button>
          </div>
        </DialogHeader>
        
        {/* Modal Body with Accordions - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 modal-scrollbar">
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
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
