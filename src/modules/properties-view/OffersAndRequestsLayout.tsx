import React from "react";
import { Button } from "@/components/ui/button";
import { PenIcon } from "lucide-react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useLocation, Outlet } from "react-router";
import { Link } from "react-router";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import PropertyDetailsPanel from "./components/PropertyDetailsPanel";

// Sample property data
const samplePropertyData = {
  price: "$150,200",
  address: "7906 Whispering Tree Ln, Richardson TX 75004",
  propertyImage: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
  inspectionPeriod: "12 Business days",
  dueDate: "Dec 24, 2024",
  threads: [
    {
      id: "1",
      participants: ["Bob", "Samantha", "Maria"],
      message: "I want to buy...",
      timestamp: "Today, 9:52pm",
      avatars: [
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face"
      ]
    },
    {
      id: "2",
      participants: ["Bob", "Smith", "Maria"],
      message: "Hey! Any update, i am still waiting wha...",
      timestamp: "Today, 9:52pm",
      avatars: [
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face"
      ]
    },
    {
      id: "3",
      participants: ["Bob", "Smith", "Maria"],
      message: "How are you doing guys?",
      timestamp: "Today, 9:52pm",
      avatars: [
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=32&h=32&fit=crop&crop=face"
      ]
    }
  ],
  jvPartners: [
    {
      id: "1",
      name: "Robert Fox",
      location: "New York, NY",
      role: "Dispositions",
      split: "50% JV Split",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face"
    },
    {
      id: "2",
      name: "Stephen Diamond",
      location: "New York, NY",
      role: "Acquisitions",
      split: "50% JV Split",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face"
    }
  ]
};

const OffersAndRequestsTabs = [
  {
    title: "All Offers",
    href: "/properties/offers",
  },
  {
    title: "Address Request",
    href: "/properties/requests",
  },
];

export const OffersAndRequestsLayout: React.FC = () => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const location = useLocation();

  // Find the active tab based on the current URL path
  const activeTab = OffersAndRequestsTabs.find((tab) => 
    location.pathname === tab.href
  ) ?? OffersAndRequestsTabs[0];

  function OffersAndRequestsTab({ tab }: { tab: { title: string; href: string } }) {
    const isActive = location.pathname === tab.href;
    return (
      <Link to={tab.href}>
        <Button
          variant="ghost"
          className={cn("pb-2 px-1 font-medium transition-colors text-sm lg:text-base", {
            "text-foreground border-b-2 border-blue-600": isActive,
            "text-muted-foreground hover:text-foreground": !isActive,
          })}
        >
          {tab.title}
        </Button>
      </Link>
    );
  }

  return (
    <div className="relative flex flex-col lg:flex-row gap-4 h-full py-4 pt-0">
      {/* Left Panel - Main Content - Takes up available space */}
      <div className="flex-1 min-w-0">
        <div className="flex-1 space-y-4 lg:space-y-6 bg-card p-4 lg:p-6 rounded-lg border border-border">
          {/* Mobile Property Details - Only show on mobile at the top */}
          {!isDesktop && (
            <div className="lg:hidden">
              <PropertyDetailsPanel {...samplePropertyData} />
            </div>
          )}

          {/* Tabs - Sticky */}
          <div className="sticky top-0 z-10 bg-card border-b border-border -mx-4 lg:-mx-6 px-4 lg:px-6 pb-2">
            <div className="flex space-x-4 lg:space-x-6">
              {OffersAndRequestsTabs.map((tab) => (
                <OffersAndRequestsTab key={tab.href} tab={tab} />
              ))}
            </div>
          </div>

          {/* Content Area - Rendered by Outlet - Scrollable */}
          <div className="min-h-0 overflow-y-auto">
            <Outlet />
          </div>
        </div>
      </div>

      {/* Right Panel - Property Details - Fixed width on desktop */}
      <div className="hidden lg:block w-full lg:w-md lg:flex-shrink-0">
        <PropertyDetailsPanel {...samplePropertyData} />
      </div>


    </div>
  );
};

export default OffersAndRequestsLayout;
