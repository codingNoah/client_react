/* eslint-disable react-refresh/only-export-components */
import {
    Home,
    HomeIcon,
    LayoutDashboard,
    LogOut,
    Network,
    RssIcon,
    SearchCode,
    Settings,
    User,
} from "lucide-react"
import HomeDispo from "@/assets/images/homedipo_logo_text.svg"
import REiDirectory from "@/assets/images/rei_directory_logo_text.svg"
const ReiDirectoryLogo = () => (
    <>
        <img src={REiDirectory} />

    </>
);

const HomeDispoLogo = () => (
    <>
        <img src={HomeDispo} />    

    </>
);


export type NavLink = {
    title: string
    isActive?: boolean
    url: string
    icon: React.ElementType
    isCustomLogo?: boolean
    logo?: React.ElementType
    items?: {
        title: string
        url: string
    }[]
}

export const primaryNavLinks: NavLink[] = [
    {
        title: "Dashboard",
        url: "/",
        isActive: true,
        icon: LayoutDashboard,
    },
    {
        title: "REI Directory",
        icon: SearchCode,
        logo: ReiDirectoryLogo,
        isCustomLogo: true,
        url: "/rei-directory",
    },
    {
        title: "Feed",
        icon: RssIcon,
        url: "/feed",
    },
    {
        title: "Profile",
        icon: User,
        url: "/profile",
        items: [
            { title: "Feed", url: "/profile/feed" },
            { title: "Personal", url: "/profile/personal" },
        ],
    },
    {
        title: "Network",
        icon: Network,
        url: "/network",
        items: [
            { title: "My Connections", url: "/network/connections"},
            { title: "Explore", url: "/network/explore"},
        ],
    },
    {
        title: "HOME DISPO",
        icon: HomeIcon,
        logo: HomeDispoLogo,
        isCustomLogo: true,
        url: "/home-dispo",
    },
    {
        title: "Properties",
        icon: Home,
        url: "/properties",
        items: [
            { title: "Add Property", url: "/properties/add" },
            { title: "Posted Properties", url: "/properties/posted" },
            { title: "Folders", url: "/properties/folders" },
            { title: "Link CRM", url: "/properties/crm" },
        ],
    },
    {
        title: "Settings",
        url: "/settings",
        icon: Settings,
    },
    {
        title: "Log Out",
        url: "/logout",
        icon: LogOut,
    },
]
