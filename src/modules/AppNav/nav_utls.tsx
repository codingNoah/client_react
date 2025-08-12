/* eslint-disable react-refresh/only-export-components */
import { HomeIcon, SearchCode, ChartNoAxesCombined } from "lucide-react";
import HomeDispo from "@/assets/images/homedipo_logo_text.svg";
import REiDirectory from "@/assets/images/rei_directory_logo_text.svg";
import Dashboard from "@/assets/images/sidebar_dashboard.svg?react";
import Feed from "@/assets/images/sidebar_feed.svg?react";
import Profile from "@/assets/images/sidebar_profile.svg?react";
import Network from "@/assets/images/sidebar_network.svg?react";
import Properties from "@/assets/images/sidebar_properties.svg?react";
import SettingsIcon from "@/assets/images/sidebar_setting.svg?react";
import Logout from "@/assets/images/sidebar_logout.svg?react";
import CRM from "@/assets/images/sidebar_crm.svg?react";

const ReiDirectoryLogo = () => (
  <>
    <img src={REiDirectory} alt="REI Directory Logo" className="h-6" />
  </>
);

const HomeDispoLogo = () => (
  <>
    <img src={HomeDispo} alt="Home Dispo Logo" className="h-6" />
  </>
);

export type NavLink = {
  title: string;
  isActive?: boolean;
  url: string;
  icon: React.ElementType;
  isCustomLogo?: boolean;
  logo?: React.ElementType;
  items?: {
    title: string;
    url: string;
  }[];
};

export const primaryNavLinks: NavLink[] = [
  {
    title: "Dashboard",
    url: "/",
    isActive: true,
    icon: Dashboard,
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
    icon: Feed,
    url: "/feed",
  },
  {
    title: "Reports",
    icon: ChartNoAxesCombined,
    url: "/reports",
  },
  {
    title: "Profile",
    icon: Profile,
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
      { title: "Buyers", url: "/buyers" },
      { title: "Team", url: "/team" },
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
    icon: Properties,
    url: "/properties",
    items: [
      { title: "Add Property", url: "/properties/add" },
      { title: "Draft Properties", url: "/properties/drafts" },
      { title: "Posted Properties", url: "/properties/posted" },
      { title: "Folders", url: "/properties/folders" },
    ],
  },
  {
    title: "Link CRM",
    url: "/link-crm",
    icon: CRM,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: SettingsIcon,
  },
  {
    title: "Log Out",
    url: "/logout",
    icon: Logout,
  },
];
