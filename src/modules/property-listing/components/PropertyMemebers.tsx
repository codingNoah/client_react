import { Button } from "@/components/ui/button";

import { Share2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import PersonSetting from "@/assets/images/setting_human.svg?react";
import PropertyMemebersAvatar from "@/components/shared/PropertyMemebersAvatar";

interface PropertyMemebersProps {
  onAdd?: () => void;
  onSettings?: () => void;
  onShare?: () => void;
  propertyID: string;
}

export default function PropertyMemebers({
  onAdd,
  onSettings,
  onShare,

  propertyID,
}: PropertyMemebersProps) {
  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Avatars + Add button reused from shared component */}
          <div className="inline-flex max-w-fit">
            <PropertyMemebersAvatar
              propertyID={propertyID}
              onAdd={onAdd}
              showAddButton
            />
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onSettings}
                className="ml-3 h-10 w-10 text-blue-600 hover:text-blue-700"
              >
                <PersonSetting className="size-6" />
                <span className="sr-only">Settings</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Settings</TooltipContent>
          </Tooltip>
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onShare}
              className="h-10 w-10 text-blue-600 hover:text-blue-700"
            >
              <Share2 className="h-6 w-6" />
              <span className="sr-only">Share</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Share</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

// Removed local avatar rendering and helpers in favor of shared PropertyMemebersAvatar
