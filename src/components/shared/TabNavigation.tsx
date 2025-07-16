
import React from "react";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContents,
  TabsContent,
} from "@/components/ui/motion-tabs";

export interface TabNavItem {
  label: string;
  value: string;
  badge?: number | string;
  content?: React.ReactNode;
}

interface TabNavigationProps {
  tabs: TabNavItem[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  actions?: React.ReactNode; // Optional actions node
}

export const TabNavigation: React.FC<TabNavigationProps> = ({
  tabs,
  value,
  onChange,
  className,
  actions,
}) => {
  return (
    <Tabs value={value} onValueChange={onChange} className={className || "w-full"}>
      <div className="py-[0.75rem] px-[1rem] flex flex-row items-center w-full bg-[#F9FAFB]">
        <TabsList className="bg-[#ECEDF3] h-[2.375rem] p-0 mr-[0.5rem] rounded-lg flex flex-row">
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="px-[0.5rem] py-[0.75rem] rounded-lg font-medium text-[0.75rem] text-center"
            >
              {tab.label}
              {tab.badge !== undefined && (
                <span
                  className="ml-2 inline-flex items-center justify-center rounded-full text-xs font-semibold bg-blue-500 text-white"
                  style={{ minWidth: 20, height: 20 }}
                >
                  {tab.badge}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        {actions && (
          <div className="flex items-center gap-[0.5rem]">{actions}</div>
        )}
      </div>
      <TabsContents className="bg-background mx-1 -mt-2 mb-1 h-full rounded-sm">
        {tabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            {tab.value === value ? tab.content : null}
          </TabsContent>
        ))}
      </TabsContents>
    </Tabs>
  );
};

export default TabNavigation; 