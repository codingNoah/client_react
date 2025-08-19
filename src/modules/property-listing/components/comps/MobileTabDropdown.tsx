import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TABS } from "../../lib/propertyDetailData";
import type { TabKey } from "../../lib/propertyDetailType";

  // Mobile dropdown navigation component
  const MobileTabDropdown = ({ activeTab, handleTabChange, mainContent }: { activeTab: TabKey, handleTabChange: (val: TabKey) => void, mainContent: React.ReactNode }) => (
    <div className="flex h-full w-full flex-col">
      <div className="flex w-full flex-row items-center justify-center px-[1rem] py-[0.75rem]">
        <Select value={activeTab} onValueChange={(val) => handleTabChange(val as TabKey)}>
          <SelectTrigger className="w-[200px] h-[2.375rem] bg-surface-2 rounded-lg border border-gray-200">
            <SelectValue placeholder="Select tab" />
          </SelectTrigger>
          <SelectContent>
            {TABS.map((tab) => (
              <SelectItem key={tab.key} value={tab.key}>
                {tab.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-1 overflow-hidden">
        {mainContent}
      </div>
    </div>
  );    

export default MobileTabDropdown;