import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { Separator } from "@radix-ui/react-separator"
import { BellDot, ChevronDown, HelpCircle, Settings, Star, User, Users2 } from "lucide-react"
import { Link, Outlet, useLocation, useMatch } from "react-router"

export function SettingLayout() {
    const isMobile = useIsMobile()
    const location = useLocation()

    const SettingTabs = [
        {
            title: "Public Profile",
            icon: <User />,
            href: "/settings",
        },
        {
            title: "Expertise",
            icon: <Star />,
            href: "/settings/expertise",
        },
        {
            title: "Rankings",
            icon: <Star />,
            href: "/settings/rankings",
        },
        {
            title: "Account Settings",
            icon: <Settings />,
            href: "/settings/account-settings",
        },
        {
            title: "Manage Notifications",
            icon: <BellDot />,
            href: "/settings/notifications",
        },
        {
            title: "Teams",
            icon: <Users2 />,
            href: "/settings/teams",
        },
        {
            title: "Support",
            icon: <HelpCircle />,
            href: "/settings/support",
        },
    ]

    // Find the active tab based on the current URL path
    const activeTab = SettingTabs.find((tab) => location.pathname === tab.href) ?? SettingTabs[0]

    type SettingTabProps = {
        tab: {
            title: string
            icon: React.ReactNode
            href: string
        }
    }

    function SettingTab({ tab }: SettingTabProps) {
        const isActive = useMatch(tab.href)
        return (
            <Link to={tab.href}>
                <Button
                    variant="ghost"
                    className={cn("w-full justify-start gap-3 py-5 text-left", {
                        "bg-primary text-primary-foreground": !!isActive,
                    })}
                >
                    {tab.icon}
                    {tab.title}
                </Button>
            </Link>
        )
    }

    return (
        <div className="flex flex-col gap-5 w-full h-full">
            {isMobile ? (
                // Mobile View: Dropdown menu
                <div className="flex items-center justify-between p-2">
                    <div className="flex items-center gap-3 font-semibold">
                        {activeTab.icon}
                        {activeTab.title}
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon">
                                <ChevronDown className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                            {SettingTabs.map((tab) => (
                                <DropdownMenuItem key={tab.href} asChild>
                                    <SettingTab tab={tab} key={tab.href} />
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            ) : (
                // Desktop View: Horizontal tabs
                <div className="flex gap-6 items-center max-w-[90vw] overflow-auto ">
                    {SettingTabs.map((tab, index) => (
                        <>
                            <SettingTab tab={tab} key={tab.href} />
                            {index < SettingTabs.length - 1 && (
                                <Separator orientation="vertical" className="h-6 bg-muted-foreground/40 w-[1px]" />
                            )}
                        </>
                    ))}
                </div>
            )}

            <div className="overflow-y-auto max-h-[83vh] px-2">
                <Outlet />
            </div>
        </div>
    )
}
