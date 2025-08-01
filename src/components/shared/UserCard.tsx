import DefaultProfile from "@/assets/default_profile.webp";
import { Eye, Mail, MapPin, Phone, UserPlus, X } from "lucide-react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type Props = {
  userId?: string;
  name?: string;
  connection?: string;
  location?: string;
  profilePicture?: string;
  isNetwork?: boolean;
  enableHover?: boolean;
};

export function UserCard({
  userId,
  name,
  location,
  connection,
  profilePicture = DefaultProfile,
  isNetwork = false,
  enableHover = false,
}: Props) {
  const [open, setOpen] = useState(false);

  const {
    data: userDetails,
    isFetching,
    isError,
    error,
  } = { data: null, isFetching: true, isError: false, error: null }; // Replace with actual data fetching logic

  const triggerContent = (
    <div className="flex gap-1">
      <img
        src={profilePicture}
        alt="Profile"
        className="mr-4 size-12 cursor-pointer rounded-lg"
      />
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span>{name}</span>•
          <span className="text-muted-foreground text-sm">{connection}</span>
        </div>
        <div className="space-x-2">
          <MapPin className="text-destructive inline-block size-5" />
          <span className="text-muted-foreground text-sm">
            {location || "N/A"}
          </span>
        </div>
      </div>
    </div>
  );

  if (!enableHover) {
    return triggerContent;
  }

  const renderUserDetails = () => {
    if (isFetching) {
      return (
        <div className="space-y-3">
          <div className="flex items-center pt-2">
            <Skeleton className="mr-2 h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="flex items-center pt-1">
            <Skeleton className="mr-2 h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-40" />
          </div>
          <div className="flex items-center pt-1">
            <Skeleton className="mr-2 h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>
      );
    }

    if (isError) {
      return (
        <Alert variant="destructive" className="mt-2">
          <AlertTitle>Error loading details</AlertTitle>
          <AlertDescription>
            {error?.data?.message || "Failed to load user information"}
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <>
        <div className="flex items-center pt-2">
          <MapPin className="text-destructive mr-2 h-4 w-4 opacity-70" />
          <span className="text-muted-foreground text-xs">
            {userDetails?.location || location || "N/A"}
          </span>
        </div>
        <div className="flex items-center pt-1">
          <Mail className="mr-2 h-4 w-4 opacity-70" />
          <span className="text-muted-foreground text-xs">
            {userDetails?.showEmail ? userDetails.email || "N/A" : "Hidden"}
          </span>
        </div>
        <div className="flex items-center pt-1">
          <Phone className="mr-2 h-4 w-4 opacity-70" />
          <span className="text-muted-foreground text-xs">
            {userDetails?.showPhone ? userDetails.phone || "N/A" : "Hidden"}
          </span>
        </div>
      </>
    );
  };

  return (
    <HoverCard
      open={open}
      onOpenChange={setOpen}
      openDelay={200}
      closeDelay={100}
    >
      <HoverCardTrigger asChild>{triggerContent}</HoverCardTrigger>

      <HoverCardContent className="relative w-max" align="start">
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-1 right-1 h-6 w-6 rounded-full p-0"
          onClick={() => setOpen(false)}
        >
          <X className="h-4 w-4" />
        </Button>

        <div className="flex flex-col gap-4">
          <div className="flex justify-between space-x-4">
            <Avatar className="size-16 rounded-lg">
              {isFetching ? (
                <Skeleton className="h-full w-full rounded-lg" />
              ) : (
                <>
                  <AvatarImage
                    src={userDetails?.profilePicture || profilePicture}
                  />
                  <AvatarFallback>{name.charAt(0)}</AvatarFallback>
                </>
              )}
            </Avatar>

            <div className="flex-1 space-y-1">
              <h4 className="text-sm font-semibold">
                {name}
                {isFetching && (
                  <Skeleton className="ml-2 inline-block h-3 w-20 align-middle" />
                )}
              </h4>

              {renderUserDetails()}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="default"
              className="w-1/2 text-center"
              disabled={isFetching}
            >
              {isFetching ? (
                <Skeleton className="h-4 w-full" />
              ) : isNetwork ? (
                <>
                  <Mail className="mr-2 h-4 w-4" />
                  Message
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" /> Connect
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              className="w-1/2 text-center"
              disabled={isFetching}
            >
              {isFetching ? (
                <Skeleton className="h-4 w-full" />
              ) : (
                <>
                  <Eye className="mr-2 h-4 w-4" /> View Profile
                </>
              )}
            </Button>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
