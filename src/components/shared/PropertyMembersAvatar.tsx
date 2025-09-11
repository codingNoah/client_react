import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

import { Loader2, Plus } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useGetSharedPropertyUsersQuery } from "@/redux/api/property/propertyApi";
import S3Image from "@/components/shared/S3Image";
import { Skeleton } from "@/components/ui/skeleton";

interface PropertyMemebersProps {
  onAdd?: () => void;
  propertyID: string;
  showAddButton?: boolean;
}

export default function PropertyMembersAvatar({
  onAdd,
  propertyID,
  showAddButton = false,
}: PropertyMemebersProps) {
  const {
    data: fetchedSharedPropertyUsers,
    isLoading: isLoadingSharedUsers,
    isFetching: isFetchingSharedUsers,
  } = useGetSharedPropertyUsersQuery({
    propertyID,
  });

  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center">
          <div className="flex -space-x-2">
            {isLoadingSharedUsers
              ? Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton
                    key={`skeleton-${i}`}
                    className="ring-background h-9 w-9 rounded-full ring-2"
                  />
                ))
              : fetchedSharedPropertyUsers?.data?.map((m) => (
                  <Tooltip key={m.id}>
                    <TooltipTrigger asChild>
                      <Avatar className="ring-background h-9 w-9 rounded-full ring-2 transition-all duration-300 ease-in-out hover:z-[1] hover:-translate-y-1 hover:shadow-md">
                        <S3Image s3Key={m?.user.img} variant="profile" />
                      </Avatar>
                    </TooltipTrigger>
                    <TooltipContent>{m.user.name}</TooltipContent>
                  </Tooltip>
                ))}

            {isFetchingSharedUsers && !isLoadingSharedUsers && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="ring-background -ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-white ring-2">
                    <Loader2 className="text-muted-foreground h-5 w-5 animate-spin" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>Syncing…</TooltipContent>
              </Tooltip>
            )}
          </div>

          {showAddButton && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={onAdd}
                  className="text-muted-foreground hover:text-foreground -ml-1 h-9 w-9 rounded-full border-dashed bg-white ring-2 transition-all duration-300 ease-in-out hover:z-[1] hover:-translate-y-1 hover:shadow-md"
                >
                  <Plus className="h-5 w-5" />
                  <span className="sr-only">Add member</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Add member</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
