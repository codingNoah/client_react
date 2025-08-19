import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { TABS } from "../../lib/propertyDetailData";
import type { TabKey } from "../../lib/propertyDetailType";

// Mobile dropdown navigation component
const MobileTabDropdown = ({ 
  activeTab, 
  handleTabChange, 
  mainContent 
}: { 
  activeTab: TabKey, 
  handleTabChange: (val: TabKey) => void, 
  mainContent: React.ReactNode 
}) => {
  // Find the active tab object
  const activeTabObj = TABS.find(tab => tab.key === activeTab) || TABS[0];

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex items-center justify-between p-2 pt-3">
        <div className="flex items-center gap-3 font-semibold">
          {activeTabObj.label}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {TABS.map((tab) => (
              <DropdownMenuItem 
                key={tab.key} 
                onClick={() => handleTabChange(tab.key)}
                className="cursor-pointer"
              >
                {tab.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="flex-1 overflow-hidden">
        {mainContent}
      </div>
    </div>
  );
};

export default MobileTabDropdown;