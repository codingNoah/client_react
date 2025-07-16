import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import React from "react";

export interface TabNavItem {
  label: string;
  value: string;
  badge?: number | string;
}

interface TabNavigationProps {
  tabs: TabNavItem[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const TabNavigation: React.FC<TabNavigationProps> = ({ tabs, value, onChange, className }) => {
  return (
    <Tabs value={value} onValueChange={onChange} className={className || "w-full"}>
      <TabsList className="bg-[#F5F6FA] rounded-lg p-1 flex flex-wrap w-full">
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="flex-1 min-w-[6.25rem] px-[0.75rem] py-[0.5rem] rounded-lg font-medium text-sm text-center data-[state=active]:bg-white data-[state=active]:border data-[state=active]:border-blue-500 data-[state=active]:text-blue-700 data-[state=active]:shadow-sm"
          >
            {tab.label}
            {tab.badge !== undefined && (
              <span
                className="ml-2 inline-flex items-center justify-center rounded-full text-xs font-semibold bg-blue-500 text-white"
                style={{ minWidth: "1.25rem", height: "1.25rem" }}
              >
                {tab.badge}
              </span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};

export default TabNavigation; 