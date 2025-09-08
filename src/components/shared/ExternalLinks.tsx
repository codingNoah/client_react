import React from "react";
import { useTheme } from "@/components/theme-provider";
import ZillowIcon from "@/assets/icons/zillow.svg?react";
import GmapsIcon from "@/assets/icons/gmaps.svg?react";
import RealtorIcon from "@/assets/icons/realtor.svg?react";
import { ExternalLink, MapPin, Home } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export interface ExternalLinkItem {
  type: "zillow" | "redfin" | "google-maps" | "realtor" | "custom";
  url: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  customIcon?: React.ReactNode;
}

interface ExternalLinksProps {
  links: ExternalLinkItem[];
  className?: string;
}

const getIconForType = (type: string, className: string) => {
  switch (type) {
    case "zillow":
      return <ZillowIcon className={className} />;
    case "redfin":
      return <Home className={className} />;
    case "google-maps":
      return <GmapsIcon className={className} />;
    case "realtor":
      return <ZillowIcon className={className} />;
    case "custom":
      return <ZillowIcon className={className} />;
    default:
      return <ZillowIcon className={className} />;
  }
};

export function ExternalLinks({ links, className = "" }: ExternalLinksProps) {
  const { theme } = useTheme();
  const isDarkMode =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const themeClasses = {
    glassyBg: isDarkMode
      ? "backdrop-blur-xs border border-white/20"
      : "backdrop-blur-xs border border-gray-200/20",
    iconColor: isDarkMode ? "text-white" : "text-gray-700",
    iconHover: isDarkMode ? "hover:text-blue-300" : "hover:text-blue-600",
  };

  const handleLinkClick = (url: string, e: React.MouseEvent) => {
    e.preventDefault();
    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (!links || links.length === 0) {
    return null;
  }

  return (
    <div className={`absolute right-4 bottom-4 flex gap-2 ${className}`}>
      <TooltipProvider delayDuration={150}>
        <div className={`rounded-lg ${themeClasses.glassyBg} backdrop-blur-md`}>
          <div className="flex gap-2">
            {links.map((link, index) => (
              <Tooltip key={`${link.type}-${index}`}>
                <TooltipTrigger asChild>
                  <a
                    href={link.url}
                    onClick={(e) => handleLinkClick(link.url, e)}
                    className={`flex h-7 w-7 items-center justify-center transition-all duration-200 ${themeClasses.iconColor} ${themeClasses.iconHover} cursor-pointer`}
                    title={link.label}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {link.customIcon || getIconForType(link.type, "w-4 h-4")}
                  </a>
                </TooltipTrigger>
                <TooltipContent>{link.label}</TooltipContent>
              </Tooltip>
            ))}
          </div>
        </div>
      </TooltipProvider>
    </div>
  );
}

export default ExternalLinks;
