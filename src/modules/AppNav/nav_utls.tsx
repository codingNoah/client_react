/* eslint-disable react-refresh/only-export-components */
import React from "react";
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
import {
  useGetUserCoreQuery,
  useGetCrmConnectionStatusQuery,
} from "@/redux/api/user/userApi";
import { useAppSelector } from "@/redux/hook";
import { selectCurrentUser } from "@/redux/api/auth/userSlice";
const OnlineIndicator = () => (
  <div className="h-3 w-3 rounded-full bg-green-500" />
);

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
  title: string | React.ReactElement;
  isActive?: boolean;
  url: string;
  icon: React.ElementType;
  isCustomLogo?: boolean;
  logo?: React.ElementType;
  tooltipText?: string;
  items?: {
    title: string;
    url: string;
  }[];
};

export const usePrimaryNavLinks = (): NavLink[] => {
  const user = useAppSelector(selectCurrentUser);
  const { data: userCore } = useGetUserCoreQuery();
  const userId = user?.id || userCore?.data?.id;

  const { data: crmStatus } = useGetCrmConnectionStatusQuery(
    { userId },
    { skip: !userId },
  );
  const isConnected = crmStatus?.data?.location_name;

  return [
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
    // {
    //   title: "Feed",
    //   icon: Feed,
    //   url: "/feed",
    // },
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
      title: isConnected ? (
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-green-700" />
          <span className="text-green-700">CRM Connected</span>
        </div>
      ) : (
        "Link Your CRM"
      ),
      url: "/integration/crm",
      icon: CRM,
    },
    ...(isConnected
      ? [
          {
            title: (
              <span
                className="ml-6 cursor-pointer text-gray-400 italic text-sm"
                title={crmStatus?.data?.location_name}
              >
                {crmStatus?.data?.location_name &&
                crmStatus.data.location_name.length > 20
                  ? `${crmStatus.data.location_name.slice(0, 20)}...`
                  : crmStatus?.data?.location_name}
              </span>
            ),
            url: "/integration/crm",
            icon: () => <div />,
          },
        ]
      : []),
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
};

export const primaryNavLinks: NavLink[] = [];
