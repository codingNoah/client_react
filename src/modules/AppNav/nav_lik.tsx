import {
    LayoutDashboard,
    User,
    Network,
    Home,
    Link,
    Settings,
    LogOut,
    ChevronDown,
    MessageSquare,
    Repeat,
    FileText,
} from "lucide-react"

// A placeholder for your custom REI Directory SVG component
const ReiDirectoryLogo = () => (
    <svg /* your custom svg code here */ width="100" height="24" viewBox="0 0 100 24">
        <text x="0" y="18" fontFamily="Arial, sans-serif" fontSize="16" fill="currentColor">
            REI Directory
        </text>
    </svg>
);

// A placeholder for your custom Home Dispo SVG component
const HomeDispoLogo = () => (
    <svg /* your custom svg code here */ width="120" height="24" viewBox="0 0 120 24">
        <text x="0" y="18" fontFamily="Arial, sans-serif" fontSize="16" fill="currentColor">
            <tspan fontWeight="bold">HOME</tspan> DISPO
        </text>
    </svg>
);


export type NavLink = {
    title: string
    label?: string
    href?: string,
    isActive?: boolean
    icon: React.ElementType // Use React.ElementType for flexibility
    isCustomLogo?: boolean   // Flag for our special SVG components
    variant: "default" | "ghost"
    subLinks?: {
        title: string
        href: string
        icon: React.ElementType
    }[]
}

export const primaryNavLinks: NavLink[] = [
    {
        isActive: true,
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        variant: "default",
    },
    {
        // This is our custom SVG logo item
        title: "REI Directory",
        icon: ReiDirectoryLogo,
        isCustomLogo: true,
        href: "/rei-directory",
        variant: "ghost",
    },
    {
        title: "Profile",
        icon: User,
        variant: "ghost",
        subLinks: [
            { title: "Feed", href: "/profile/feed", icon: Repeat },
            { title: "Personal", href: "/profile/personal", icon: User },
        ],
    },
    {
        title: "Network",
        icon: Network,
        variant: "ghost",
        subLinks: [
            { title: "My Connections", href: "/network/connections", icon: Network },
            { title: "Explore", href: "/network/explore", icon: MessageSquare },
        ],
    },
    // This is our second custom SVG logo item
    {
        title: "HOME DISPO",
        icon: HomeDispoLogo,
        isCustomLogo: true,
        href: "/home-dispo",
        variant: "ghost",
    },
    {
        title: "Properties",
        icon: Home,
        variant: "ghost",
        subLinks: [
            { title: "Add Property", href: "/properties/add", icon: FileText },
            { title: "Posted Properties", href: "/properties/posted", icon: FileText },
            { title: "Folders", href: "/properties/folders", icon: FileText },
            { title: "Link CRM", href: "/properties/crm", icon: Link },
        ],
    },
    {
        title: "Settings",
        href: "/settings",
        icon: Settings,
        variant: "ghost",
    },
    {
        title: "Log Out",
        href: "/logout",
        icon: LogOut,
        variant: "ghost",
    },
  ]