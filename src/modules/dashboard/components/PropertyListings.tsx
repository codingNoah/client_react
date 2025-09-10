import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import type { PropertyTab, Property } from '../types/index';
import { DraftPropertyCard } from '@/modules/properties-view/components/DraftPropertyCard';
import { Folder, ChevronDown } from 'lucide-react';
import PlusIcon from '@/assets/icons/plus_icon.svg';
import LeftArrowIcon from '@/assets/icons/left_arrow.svg';
import RightArrowIcon from '@/assets/icons/right_arrow.svg';

interface PropertyListingsProps {
  tabs: PropertyTab[];
  properties: Property[];
  onTabChange: (tabId: string) => void;
  onMoreOptions: (id: string) => void;
  onCreateFolder?: () => void;
}

export function PropertyListings({ 
  tabs, 
  properties, 
  onTabChange, 
  onMoreOptions
}: PropertyListingsProps) {
  const [activeTab, setActiveTab] = useState(tabs.find(tab => tab.active)?.id || tabs[0].id);
  const isMobile = useIsMobile();

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    onTabChange(tabId);
  };

  // Find the active tab object for mobile display
  const activeTabObj = tabs.find(tab => tab.id === activeTab) || tabs[0];

  return (
    <div className="space-y-6 bg-white dark:bg-background p-4">
      {/* Property Tabs with Actions */}
      <div className="w-full border-b border-[#D6D7DC] dark:border-gray-700 opacity-100 pb-4">
        {isMobile ? (
          // Mobile View: Dropdown menu
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3 font-semibold">
              <span className="font-['Poppins'] font-medium text-sm leading-[22px] text-[#4D506B] dark:text-gray-200">
                {activeTabObj.label}
              </span>
              <span className="font-['Poppins'] font-medium text-[10px] leading-[14px] bg-[#E6F0FF] dark:bg-blue-900 text-[#4D506B] dark:text-blue-200 px-1.5 py-0.5 rounded">
                {activeTabObj.count}
              </span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {tabs.map((tab) => (
                  <DropdownMenuItem 
                    key={tab.id} 
                    onClick={() => handleTabClick(tab.id)}
                    className={cn("cursor-pointer", {
                      "bg-primary text-primary-foreground": activeTab === tab.id,
                    })}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-['Poppins'] font-medium text-sm leading-[22px]">
                        {tab.label}
                      </span>
                      <span className={cn(
                        "font-['Poppins'] font-medium text-[10px] leading-[14px] px-1.5 py-0.5 rounded",
                        activeTab === tab.id
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : "bg-[#F2F2F7] dark:bg-gray-700 text-[#6C6D89] dark:text-gray-400"
                      )}>
                        {tab.count}
                      </span>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          // Desktop View: Responsive tabs with wrapping
          <div className="flex items-center justify-between w-full">
            <div className="flex flex-wrap items-center gap-4 lg:gap-6">
              {tabs.map((tab) => {
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleTabClick(tab.id)}
                    className={`pb-2 px-1 transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-b-2 border-[#0066FF] text-[#4D506B] dark:text-gray-200 font-[\'Poppins\'] font-medium text-sm leading-[22px]'
                        : 'text-[#6C6D89] dark:text-gray-400 font-[\'Poppins\'] font-medium text-sm leading-[22px] hover:text-gray-900 dark:hover:text-gray-100'
                    }`}
                  >
                    <span className="font-['Poppins'] font-medium text-sm leading-[22px]">
                      {tab.label}
                    </span>
                    <span className={`ml-1 font-[\'Poppins\'] font-medium text-[10px] leading-[14px] ${
                      activeTab === tab.id
                        ? 'bg-[#E6F0FF] dark:bg-blue-900 text-[#4D506B] dark:text-blue-200 px-1.5 py-0.5 rounded'
                        : 'bg-[#F2F2F7] dark:bg-gray-700 text-[#6C6D89] dark:text-gray-400 px-1.5 py-0.5 rounded'
                    }`}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
              
              {/* Vertical separator between tabs and dynamic section */}
              <div className="w-px h-6 bg-[#D6D7DC] dark:bg-gray-600 opacity-100 self-start" />
              
              <div className="flex items-center gap-4 lg:gap-6 pb-2">
                <div className="flex items-center gap-1">
                  <span className="font-['Poppins'] font-medium text-sm leading-[22px] text-[#6C6D89] dark:text-gray-400">My Folder</span>
                  <span className="font-['Poppins'] font-medium text-[10px] leading-[14px] bg-[#F2F2F7] dark:bg-gray-700 text-[#6C6D89] dark:text-gray-400 px-1.5 py-0.5 rounded">0</span>
                </div>
                <div className="w-px h-6 bg-[#D6D7DC] dark:bg-gray-600 opacity-100 self-center" />
                <img src={PlusIcon} alt="Plus" className="w-4 h-4 cursor-pointer dark:bg-background" />
                <div className="w-px h-6 bg-[#D6D7DC] dark:bg-gray-600 opacity-100 self-center" />
                <Folder className="w-4 h-4 cursor-pointer dark:text-gray-400" />
              </div>
            </div>
            
            <div className="flex items-center gap-2 self-start">
              <img src={LeftArrowIcon} alt="Previous" className="w-6 h-6 dark:invert cursor-pointer" />
              <img src={RightArrowIcon} alt="Next" className="w-6 h-6 dark:invert cursor-pointer" />
            </div>
          </div>
        )}
      </div>

      {/* Property Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-6">
        {properties.map((property) => (
          <DraftPropertyCard
            key={property.id}
            property={property}
            onMoreOptions={onMoreOptions}
          />
        ))}
      </div>
    </div>
  );
}