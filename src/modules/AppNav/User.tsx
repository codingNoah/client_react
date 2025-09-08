import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ChevronDown } from "lucide-react";
import DefaultProfile from "@/assets/default_profile.webp";
import { Link } from "react-router"; // 1) import Link
import { logOut, selectCurrentUser } from "@/redux/api/auth/userSlice";
import { useAppDispatch } from "@/redux/hook";
import { useSelector } from "react-redux";
import S3Image from "@/components/shared/S3Image";

// 2) menuItems is now an object with label + href

export default function UserAvatar() {
  const currentUser = useSelector(selectCurrentUser);

  const dispatch = useAppDispatch();

  const handleLogout = () => {
    dispatch(logOut());
  };

  const menuItems = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "HomeDispo Profile", href: "/profile" },
    { label: "My Settings", href: "/settings" },
    { label: "Link REICB", href: "/link-reicb" },
    { label: "Support", href: "/support" },
    { label: "Sign out", href: "#", onClick: handleLogout },
  ];
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="hover:bg-hover flex cursor-pointer items-center space-x-2 rounded-lg px-3 py-2 transition-colors md:border">
            <div className="h-8 w-8 overflow-hidden rounded-full">
              <S3Image
                s3Key={currentUser?.img || undefined}
                variant="profile"
                alt="User profile"
                fallbackSrc={DefaultProfile}
                className="h-full w-full rounded-lg object-cover"
                showSkeleton
              />
            </div>
            <span className="text-text-main text-sm font-medium capitalize">
              {currentUser?.name}
            </span>
            <ChevronDown className="text-text-muted h-4 w-4" />
          </div>
        </TooltipTrigger>

        <TooltipContent
          align="end"
          side="bottom"
          className="bg-popover [&_svg]:bg-popover [&_svg]:fill-popover w-80 rounded-lg border-none p-0 [&_svg]:h-8 [&_svg]:w-6"
        >
          <Card className="bg-popover rounded-lg border-none shadow">
            <CardContent className="p-0">
              {/* Background Image Header */}
              <div
                className="relative h-24 w-full bg-center"
                style={{
                  backgroundImage:
                    "url('/placeholder.svg?height=256&width=256')",
                }}
              >
                <div className="absolute inset-0 rounded-t-lg bg-black/20" />
              </div>

              {/* Profile Section */}
              <div className="relative -mt-8 px-6 pb-4">
                <div className="flex flex-col items-center">
                  <Avatar className="h-16 w-16 border-4 shadow-lg">
                    <S3Image
                      s3Key={currentUser?.img || undefined}
                      variant="profile"
                      alt="User profile"
                      fallbackSrc={DefaultProfile}
                      className="h-full w-full rounded-lg object-cover"
                      showSkeleton
                    />
                  </Avatar>

                  <div className="mt-3 mb-4 text-center">
                    <h3 className="text-lg font-semibold capitalize">
                      {currentUser?.name}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {currentUser?.email}
                    </p>
                  </div>
                </div>

                <Separator className="mb-2" />

                {/* 3) Wrap each Button in a Link */}
                <div className="flex flex-col space-y-1 text-start">
                  {menuItems.map(({ label, href, onClick }) => (
                    <Link to={href} key={href} className="w-fit">
                      <Button variant="ghost" onClick={onClick || (() => {})}>
                        {label}
                      </Button>
                    </Link>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
