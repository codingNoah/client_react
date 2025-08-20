import React from "react";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContents,
  TabsContent,
} from "@/components/ui/motion-tabs";
import { useTheme } from "next-themes";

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
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  

  return (
    <Tabs
      value={value}
      onValueChange={onChange}
      className={className || "w-full h-full"}
    >
      <div className="flex w-full flex-row items-center px-[1rem] py-[0.75rem]">
        <TabsList className={`${isDarkMode ? 'bg-[#3c4c68]' : 'bg-surface-2'} mr-[0.5rem] flex h-[2.375rem] w-full flex-row rounded-lg p-0`}>
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="rounded-lg px-[0.5rem] py-[0.75rem] text-center text-[0.75rem] font-medium transition-all duration-300 data-[state=active]:border data-[state=active]:border-[#1179EC] data-[state=active]:shadow-[0_0_0_4px_#106EB824]"
            >
              {tab.label}
              {tab.badge !== undefined && (
                <span
                  className="ml-2 inline-flex items-center justify-center rounded-full bg-blue-500 text-xs font-semibold text-white"
                  style={{ minWidth: 20, height: 20 }}
                >
                  {tab.badge}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        {actions && (
          <div className="flex items-center gap-[0] md:gap-[0.5rem]">
            {actions}
          </div>
        )}
      </div>
      <TabsContents className="bg-card -mt-2 h-full rounded-sm">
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
