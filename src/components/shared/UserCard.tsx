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
import { cn } from "@/lib/utils"; // Assuming you have a utility for classnames
import S3Image from "./S3Image";

const sizeConfig = {
  default: {
    container: "gap-1",
    image: "mr-4 size-12",
    textContainer: "gap-1",
    name: "text-ba capitalizese",
    meta: "text-sm",
    icon: "size-5",
    hover: {
      avatar: "size-16",
      name: "text-sm capitalize",
      meta: "text-xs",
      icon: "h-4 w-4",
    },
  },
  sm: {
    container: "gap-1",
    image: "mr-3 size-10",
    textContainer: "gap-0.5",
    name: "text-sm capitalize",
    meta: "text-xs",
    icon: "size-4",
    hover: {
      avatar: "size-14",
      name: "text-sm capitalize",
      meta: "text-xs",
      icon: "h-4 w-4",
    },
  },
  xs: {
    container: "gap-0.5",
    image: "mr-2 size-8",
    textContainer: "gap-0.5",
    name: "text-xs capitalize",
    meta: "text-[11px]",
    icon: "size-3.5",
    hover: {
      avatar: "size-12",
      name: "text-xs capitalize",
      meta: "text-[11px]",
      icon: "h-3.5 w-3.5",
    },
  },
};

type Props = {
  userId?: string;
  name?: string;
  connection?: string;
  location?: string;
  profilePicture?: string;
  isNetwork?: boolean;
  enableHover?: boolean;
  size?: keyof typeof sizeConfig;
};

export function UserCard({
  userId,
  name,
  location,
  connection,
  profilePicture = DefaultProfile,
  isNetwork = false,
  enableHover = false,
  size = "default",
}: Props) {
  const [open, setOpen] = useState(false);
  const styles = sizeConfig[size];

  const {
    data: userDetails,
    isFetching,
    isError,
    error,
  } = { data: null, isFetching: true, isError: false, error: null }; // Replace with actual data fetching logic

  const triggerContent = (
    <div className={cn("flex", styles.container)}>
      <S3Image
        s3Key={profilePicture}
        variant="profile"
        className={cn(styles.image, "cursor-pointer rounded-lg object-cover")}
      />
      <div className={cn("flex flex-col", styles.textContainer)}>
        <div className="flex items-center gap-2">
          <span className={styles.name}>{name}</span>
          {connection && (
            <>
              •
              <span className={cn("text-muted-foreground", styles.meta)}>
                {connection}
              </span>
            </>
          )}
        </div>
        <div className="space-x-2">
          <MapPin
            className={cn("text-destructive inline-block", styles.icon)}
          />
          <span className={cn("text-muted-foreground", styles.meta)}>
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
          <MapPin
            className={cn(
              "text-destructive mr-2 opacity-70",
              styles.hover.icon,
            )}
          />
          <span className={cn("text-muted-foreground", styles.hover.meta)}>
            {userDetails?.location || location || "N/A"}
          </span>
        </div>
        <div className="flex items-center pt-1">
          <Mail className={cn("mr-2 opacity-70", styles.hover.icon)} />
          <span className={cn("text-muted-foreground", styles.hover.meta)}>
            {userDetails?.showEmail ? userDetails.email || "N/A" : "Hidden"}
          </span>
        </div>
        <div className="flex items-center pt-1">
          <Phone className={cn("mr-2 opacity-70", styles.hover.icon)} />
          <span className={cn("text-muted-foreground", styles.hover.meta)}>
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
            <Avatar className={cn(styles.hover.avatar, "rounded-lg")}>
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
              <h4 className={cn("font-semibold capitalize", styles.hover.name)}>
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
                  <Mail className={cn("mr-2", styles.hover.icon)} />
                  Message
                </>
              ) : (
                <>
                  <UserPlus className={cn("mr-2", styles.hover.icon)} /> Connect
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
                  <Eye className={cn("mr-2", styles.hover.icon)} /> View Profile
                </>
              )}
            </Button>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
