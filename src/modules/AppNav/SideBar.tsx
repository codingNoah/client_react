// src/components/Sidebar.tsx

"use client";

import { useState } from "react";
import {
    ArrowLeft,
    ArrowRight,
    ChevronDown,
    Flag,
} from "lucide-react";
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

import { primaryNavLinks, type NavLink } from "./nav_utls";
import { Link, useMatch } from "react-router";
import { Separator } from "@/components/ui/separator";
import { useIsMobile } from "@/hooks/use-mobile";

// You should replace <a> with your router's <Link> component (e.g., from Next.js)

export function Sidebar() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const isMobile: boolean = useIsMobile();

    const toggleSidebar = () => {
        setIsCollapsed((prevIsCollapsed) => !prevIsCollapsed);
    };

    return (
        <div
            className={cn(
                "flex rounded-lg flex-col justify-between  bg-card transition-all duration-300 ease-in-out h-[calc(100vh-7rem)] ",
                isCollapsed ? "w-[88px]" : "w-72",
                isMobile && "hidden inset-0 z-50"
            )}
        >
            <div className="flex flex-col gap-y-4 p-4 max-h-[80%] overflow-y-auto">
                {/* Header */}

                {/* Navigation Links */}
                <nav className="flex flex-col gap-y-1">
                    {primaryNavLinks.map((link) => (
                        <NavItem key={link.title} link={link} isCollapsed={isCollapsed} />
                    ))}
                </nav>
            </div>

            {/* Footer */}
            <div
                className={cn(
                    "flex flex-col items-center gap-4 p-4 transition-opacity",
                )}
            >
                <div className={cn("flex flex-col items-center gap-4", isCollapsed ? "hidden" : "opacity-100")}>
                    <Button
                        variant="ghost"
                        className="w-full justify-start gap-x-2 bg-primary/10 hover:bg-primary/20"
                    >
                        <Flag className="h-4 w-4" />
                        Feedback
                    </Button>
                    <Card className="w-full bg-primary/10">
                        <CardContent className="">
                            <h3 className="font-semibold ">Basic Plan</h3>
                            <p className="text-sm ">
                                You are on Free Plan. Consider upgrading
                            </p>
                            <div className="mt-4 flex items-center justify-between">
                                <Button
                                    variant="link"
                                    className="p-0 font-semibold"
                                >
                                    Upgrade Plan
                                </Button>
                                <Button variant="link" className="p-0 text-slate-500">
                                    Dismiss
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <Separator />
                <div className="flex justify-center items-center px-4">
                    <Button
                        onClick={toggleSidebar}
                        variant="outline"
                        size="icon"
                        className={cn(
                            "h-10 w-10 rounded-full ",
                            isCollapsed && "self-center"
                        )}
                    >
                        {isCollapsed ? (
                            <ArrowRight className="h-5 w-5" />
                        ) : (
                            <ArrowLeft className="h-5 w-5" />
                        )}
                    </Button>
                </div>
            </div>

            {/* Collapse/Expand Toggle */}

        </div>
    );
}

// Sub-component for each navigation item
function NavItem({ link, isCollapsed }: { link: NavLink; isCollapsed: boolean }) {
    const Icon = link.icon;

    //get active path from the link object from react router
    const isActivePath = useMatch(link.url);

    // Active styles for parent and child links
    const activeLinkClasses = "bg-primary/20 text-blue-600 font-semibold";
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
                                isActivePath && activeLinkClasses
                            )}
                            asChild
                        >
                            <Link to={link.url}>
                                <Icon className="h-5 w-5" />
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="[&_svg]:bg-foreground [&_svg]:fill-foreground bg-foreground text-accent">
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
            <Collapsible defaultOpen={link.isActive} className="group">
                <Button
                    variant="ghost"
                    className={cn(
                        "h-12 justify-start gap-x-4 px-4 w-full hover:bg-primary/20 hover:text-primary",
                        isActivePath && activeLinkClasses
                    )}
                    asChild>

                    <div
                        className={cn(
                            "flex h-12 items-center justify-between rounded-lg pl-4 pr-2",
                        )}
                    >
                        <Link
                            to={link.url}
                            className={cn(
                                "flex flex-1 items-center gap-x-4 ",
                                link.isActive && " font-semibold"
                            )}
                        >
                            <Icon className="h-5 w-5" />
                            <span className="flex-1 text-left">{link.title}</span>
                        </Link>
                        <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                {/* This will now work correctly! */}
                                <ChevronDown className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                            </Button>
                        </CollapsibleTrigger>
                    </div>
                </Button>
                <CollapsibleContent>
                    <div className="ml-5 mt-2 flex flex-col gap-y-1 border-l-2 pl-5">
                        {link.items.map((item) => (
                            <Button
                                key={item.title}
                                variant="ghost"
                                className={cn(
                                    "h-10 justify-start pl-4 text-slate-600",
                                )}
                                asChild
                            >
                                <Link to={item.url}>{item.title}</Link>
                            </Button>
                        ))}
                    </div>
                </CollapsibleContent>
            </Collapsible>
        );
    }

    // If item is a simple link or a custom logo link
    return (
        <Button
            variant="ghost"
            className={cn(
                "h-12 justify-start gap-x-4 px-4 hover:bg-primary/20 hover:text-primary",
                isActivePath && activeLinkClasses
            )}
            asChild
        >
            <Link to={link.url}>
                {!link.isCustomLogo && <Icon className="h-5 w-5" />}
                {link.isCustomLogo && link.logo ? (
                    <link.logo />
                ) : (
                    <span>{link.title}</span>
                )}
            </Link>
        </Button>
    );
}