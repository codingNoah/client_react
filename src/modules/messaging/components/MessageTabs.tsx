import TabNavigation from "@/components/shared/TabNavigation";
import type { TabNavItem } from "@/components/shared/TabNavigation";

interface MessageTabsProps {
  activeTab: "general" | "property";
  onTabChange: (tab: "general" | "property") => void;
  generalCount?: number;
  propertyCount?: number;
}

export function MessageTabs({
  activeTab,
  onTabChange,
  generalCount = 0,
  propertyCount = 0,
}: MessageTabsProps) {
  const tabs: TabNavItem[] = [
    { label: "General Messages", value: "general", badge: generalCount },
    { label: "Property Threads", value: "property", badge: propertyCount },
  ];
  return (
      <TabNavigation
        tabs={tabs}
        value={activeTab}
        onChange={(val) => onTabChange(val as "general" | "property")}
      />
  );
}

export default MessageTabs;
     