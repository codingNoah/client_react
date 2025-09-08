import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

import { Plus, Settings, Share2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import PersonSetting from "@/assets/images/setting_human.svg?react";
import { usePageModal } from "../context/PropertyModalContext";
import { useGetSharedPropertyUsersQuery } from "@/redux/api/property/propertyApi";
import type { SharedPropertyUsers } from "@/redux/api/property/propertyTypes";

type Member = {
  id: string | number;
  name: string;
  avatarUrl?: string;
};

interface PropertyMemebersProps {
  members?: Member[];
  onAdd?: () => void;
  onSettings?: () => void;
  onShare?: () => void;
  propertyID: string;
  sharedPropertyUsers: SharedPropertyUsers[];
}

const DEFAULT_MEMBERS: Member[] = [
  { id: 1, name: "Alex Johnson", avatarUrl: "https://i.pravatar.cc/100?img=1" },
  { id: 2, name: "Sam Lee", avatarUrl: "https://i.pravatar.cc/100?img=2" },
  { id: 3, name: "Jamie Cruz", avatarUrl: "https://i.pravatar.cc/100?img=3" },
  { id: 4, name: "Taylor Kim", avatarUrl: "https://i.pravatar.cc/100?img=4" },
  { id: 5, name: "Jordan Patel", avatarUrl: "https://i.pravatar.cc/100?img=5" },
];

export default function PropertyMemebers({
  members = DEFAULT_MEMBERS,
  onAdd,
  onSettings,
  onShare,
  propertyID,
  sharedPropertyUsers,
}: PropertyMemebersProps) {
  console.log("sharedPropertyUsers", sharedPropertyUsers);

  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center">
          <div className="flex -space-x-2">
            {sharedPropertyUsers?.map((m) => (
              <Tooltip key={m.id}>
                <TooltipTrigger asChild>
                  <Avatar className="ring-background h-9 w-9 rounded-full ring-2 transition-all duration-300 ease-in-out hover:z-[1] hover:-translate-y-1 hover:shadow-md">
                    <AvatarImage src={m?.avatarUrl} alt={m.user.name} />
                    <AvatarFallback className="text-xs">
                      {initials(m.user.name ?? "")}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>{m.user.name}</TooltipContent>
              </Tooltip>
            ))}
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={onAdd}
                className="ß text-muted-foreground hover:text-foreground -ml-1 h-9 w-9 rounded-full border-dashed bg-white ring-2 transition-all duration-300 ease-in-out hover:z-[1] hover:-translate-y-1 hover:shadow-md"
              >
                <Plus className="h-5 w-5" />
                <span className="sr-only">Add member</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Add member</TooltipContent>
          </Tooltip>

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
              onClick={onAdd}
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

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
