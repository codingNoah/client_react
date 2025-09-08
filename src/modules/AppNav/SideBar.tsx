// src/components/Sidebar.tsx

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, Flag, X } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils"; // Your utility for merging Tailwind classes

import { usePrimaryNavLinks, type NavLink } from "./nav_utls";
import { Link, useLocation } from "react-router";
import MobileLogo from "@/assets/images/homedipo_icon.svg";
import { useSidebar } from "@/context/SidebarContext";
import { useDispatch, useSelector } from "react-redux";
import {
  closeInbox,
  minimizeMobileChat,
} from "@/redux/api/messaging/messagingSlice";
import type { RootState } from "@/redux/store";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { ModeToggle } from "@/components/shared/ModeToggle";

// You should replace <a> with your router's <Link> component (e.g., from Next.js)

export function Sidebar() {
  const {
    isCollapsed,
    toggleSidebar,
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
  } = useSidebar();
  const isMobile: boolean = useMediaQuery("(max-width: 1024px)");
  const primaryNavLinks = usePrimaryNavLinks();

  const handleNavigate = () => {
    if (isMobile) {
      setIsMobileSidebarOpen(false);
    }
  };

  const sidebarContent = (
    <>
      <div className="scrollbar-hide flex max-h-[80%] flex-col gap-y-4 overflow-y-auto p-2 pt-2 md:pt-2">
        {/* Header */}

        {isMobile && (
          <div className="flex items-center justify-between gap-2">
            <img src={MobileLogo} alt="Logo" className="h-9 w-auto" />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <X className="h-9 w-8" />
            </Button>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex flex-col gap-y-1">
          {primaryNavLinks.map((link) => (
            <NavItem
              key={link.title}
              link={link}
              isCollapsed={isCollapsed && !isMobile}
              onNavigate={handleNavigate}
            />
          ))}
        </nav>
      </div>

      {/* Footer */}
      <div
        className={cn(
          "flex flex-col items-center gap-4 p-2 transition-opacity",
        )}
      >
        <div
          className={cn(
            "flex flex-col items-center gap-4",
            isCollapsed && !isMobile ? "hidden" : "opacity-100",
          )}
        >
          <Button
            variant="ghost"
            className="bg-primary/10 hover:bg-primary/20 w-full justify-start gap-x-2"
          >
            <Flag className="h-4 w-4" />
            Feedback
          </Button>
          <Card className="bg-primary/10 w-full p-2">
            <CardContent className="p-0">
              <h3 className="text-sm font-semibold">Basic Plan</h3>
              <p className="text-muted-foreground text-[11px]">
                You are on Free Plan. Consider upgrading
              </p>
              <div className="mt-4 flex items-center justify-between text-sm">
                <Button variant="link" className="p-0 font-semibold">
                  Upgrade Plan
                </Button>
                <Button variant="link" className="p-0 text-slate-500">
                  Dismiss
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className={cn("w-full px-2", isMobile && "hidden")}>
          {isCollapsed ? (
            <div className="flex flex-col items-center gap-3">
              <ModeToggle />
              <Button
                onClick={toggleSidebar}
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-full"
              >
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>
          ) : (
            <div className="flex w-full items-center justify-between gap-3">
              <ModeToggle />
              <Button
                onClick={toggleSidebar}
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-full"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <div
        className={cn(
          "fixed inset-0 z-50 transition-opacity duration-300",
          isMobileSidebarOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <div
          className="absolute inset-0 bg-black/60"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
        <div
          className={cn(
            "bg-card flex h-dvh w-56 flex-col justify-between transition-transform duration-300 ease-in-out",
            isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          {sidebarContent}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "bg-card flex h-[calc(100dvh-5.2rem)] flex-col justify-between rounded-lg transition-all duration-300 ease-in-out lg:h-[calc(100dvh-7rem)]",
        isCollapsed ? "w-[4rem]" : "w-56",
      )}
    >
      {sidebarContent}
    </div>
  );
}

// Sub-component for each navigation item
function NavItem({
  link,
  isCollapsed,
  onNavigate,
}: {
  link: NavLink;
  isCollapsed: boolean;
  onNavigate?: () => void;
}) {
  const Icon = link.icon;
  const location = useLocation();
  const pathname = location.pathname;
  // Active checks for parent and children based on current URL
  const isParentActive =
    pathname === link.url || pathname.startsWith(link.url + "/");
  const isChildActive = (link.items ?? []).some(
    (item) => pathname === item.url || pathname.startsWith(item.url + "/"),
  );
  const isActivePath = isParentActive || isChildActive;
  // control dropdown open state unconditionally; init open if parent/child active
  const [open, setOpen] = useState<boolean>(() =>
    Boolean(link.items && (link.isActive || isParentActive || isChildActive)),
  );
  useEffect(() => {
    if (link.items && (isParentActive || isChildActive)) {
      setOpen(true);
    }
  }, [link.items, isParentActive, isChildActive]);

  const dispatch = useDispatch();
  const isMobile = useMediaQuery("(max-width: 1024px)");
  const { inboxOpen } = useSelector((state: RootState) => state.messaging);
  const { activeMobileChat } = useSelector(
    (state: RootState) => state.messaging,
  );

  const handleClick = () => {
    if (isMobile && activeMobileChat) {
      dispatch(minimizeMobileChat());
    }
    if (isMobile && inboxOpen) {
      dispatch(closeInbox());
    }
    if (onNavigate) {
      onNavigate();
    }
  };

  // Active styles for parent and child links
  const activeLinkClasses = "bg-accent text-accent-foreground font-semibold";
  if (isCollapsed) {
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={isActivePath ? "secondary" : "ghost"}
              size="icon"
              className={cn(
                "h-12 w-12 rounded-lg",
                isActivePath && activeLinkClasses,
              )}
              asChild
            >
              <Link to={link.url} onClick={handleClick}>
                <Icon className="size-5" />
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="right"
            className="[&_svg]:bg-foreground [&_svg]:fill-foreground bg-foreground text-accent"
          >
            <p>{link.title}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  // --- Expanded View ---

  // If item has a dropdown menu
  if (link.items) {
    return (
      // Add className="group" to the root Collapsible component
      <Collapsible open={open} onOpenChange={setOpen} className="group">
        <Button
          variant="ghost"
          className={cn(
            "hover:bg-accent hover:text-accent-foreground h-9 w-full justify-start gap-x-4 px-4 text-[13px]",
            isActivePath && activeLinkClasses,
          )}
          asChild
        >
          <div className="flex h-9 items-center justify-between rounded-lg px-3 pr-3 pl-3">
            <Link
              to={link.url}
              className={cn(
                "flex flex-1 items-center gap-x-4",
                link.isActive && "font-semibold",
              )}
              onClick={handleClick}
            >
              <Icon className="size-5" />
              <span className="flex-1 text-left">{link.title}</span>
            </Link>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-8">
                <ChevronDown className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180" />
              </Button>
            </CollapsibleTrigger>
          </div>
        </Button>
        <CollapsibleContent>
          <div className="mt-2 ml-5 flex flex-col gap-y-1 border-l-2 pl-2">
            {link.items.map((item) => (
              <Button
                key={item.title}
                variant="ghost"
                className={cn(
                  "h-9 justify-start pl-4 text-[13px]",
                  pathname === item.url || pathname.startsWith(item.url + "/")
                    ? activeLinkClasses
                    : "text-slate-600",
                )}
                asChild
              >
                <Link to={item.url} onClick={handleClick}>
                  {item.title}
                </Link>
              </Button>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  }

  const buttonContent = (
    <Button
      variant="ghost"
      className={cn(
        "hover:bg-accent hover:text-accent-foreground h-9 justify-start gap-x-4 px-4",
        isActivePath && activeLinkClasses,
      )}
      asChild
    >
      <Link to={link.url} onClick={handleClick} className="px-2 pl-3">
        {!link.isCustomLogo && <Icon className="size-5" />}
        {link.isCustomLogo && link.logo ? (
          <link.logo />
        ) : (
          <span>{link.title}</span>
        )}
      </Link>
    </Button>
  );

  if (link.tooltipText) {
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            {buttonContent}
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>{link.tooltipText}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return buttonContent;
}
