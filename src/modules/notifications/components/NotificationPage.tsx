import React, { useState, useEffect } from "react";
import { useNotifications } from "../hooks/useNotifications";
import NotificationList from "./NotificationList";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

const NotificationPage: React.FC = () => {
  const { notifications } = useNotifications();
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const isMobile = useIsMobile();

  // Simulate loading delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // Filter notifications based on active tab
  const getFilteredNotifications = () => {
    if (activeTab === "all") return notifications;
    
    return notifications.filter(notification => {
      switch (activeTab) {
        case "networking":
          return notification.category === "connection_requests" || notification.category === "profile_views";
        case "properties":
          return notification.category === "property_shares" || notification.category === "offers";
        case "address_request":
          return notification.category === "address_requests";
        case "offers":
          return notification.category === "offers";
        default:
          return true;
      }
    });
  };

  // Get counts for each category
  const getCategoryCount = (category: string) => {
    if (category === "all") return notifications.length;
    
    switch (category) {
      case "networking":
        return notifications.filter(n => ["connection_requests", "profile_views"].includes(n.category)).length;
      case "properties":
        return notifications.filter(n => ["property_shares", "offers"].includes(n.category)).length;
      case "address_request":
        return notifications.filter(n => n.category === "address_requests").length;
      case "offers":
        return notifications.filter(n => n.category === "offers").length;
      default:
        return 0;
    }
  };

  const tabs = [
    { id: "all", label: "All", count: getCategoryCount("all") },
    { id: "networking", label: "Networking", count: getCategoryCount("networking") },
    { id: "properties", label: "Properties", count: getCategoryCount("properties") },
    { id: "address_request", label: "Address Requests", count: getCategoryCount("address_request") },
    { id: "offers", label: "Offers", count: getCategoryCount("offers") },
  ];

  const filteredNotifications = getFilteredNotifications();

  // Get the active tab object for display
  const activeTabData = tabs.find(tab => tab.id === activeTab) || tabs[0];

  return (
    <div className="min-h-screen bg-background">
      {/* Responsive padding and spacing */}
      <div className={`${isMobile ? 'p-2' : 'p-4'} ${isMobile ? 'pl-2' : 'pl-0'} pt-0`}>
        {/* Top Navigation Bar - Responsive Design */}
        <div className={`${isMobile ? 'px-2 py-3' : 'px-6 py-4'} pl-0 pt-0`}>
          {isMobile ? (
            // Mobile View: Dropdown menu (like settings)
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 font-semibold">
                <span className="text-lg text-foreground">{activeTabData.label}</span>
                <span className="w-6 h-6 flex items-center justify-center rounded-md text-xs font-medium bg-accent">
                  {activeTabData.count}
                </span>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {tabs.map((tab) => (
                    <DropdownMenuItem key={tab.id} onClick={() => setActiveTab(tab.id)}>
                      <div className="flex w-full items-center justify-between">
                        <span>{tab.label}</span>
                        <span className="w-6 h-6 flex items-center justify-center rounded-md text-xs font-medium bg-accent">
                          {tab.count}
                        </span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            /* Desktop/Tablet: Normal horizontal tabs */
            <div className="flex space-x-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-sm font-medium transition-all duration-200 flex items-center ${
                    activeTab === tab.id
                      ? "border-2 border-blue-300 rounded-lg bg-transparent text-blue-700"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  {tab.label} 
                  <span className={`ml-2 w-6 h-6 flex items-center justify-center rounded-md text-xs font-medium bg-accent`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Content Area - Responsive */}
        <div className={`${isMobile ? 'mt-2' : 'mt-4'}`}>
          {/* Notification Panel - Responsive width and spacing */}
          <div className={`bg-card rounded-2xl shadow-lg border w-full ${
            isMobile ? 'rounded-xl' : 'rounded-2xl'
          }`}>  
            {/* Notification List - Responsive padding */}
            <div className={`${isMobile ? 'p-3' : 'p-4'}`}>
              <NotificationList 
                notifications={filteredNotifications}
                isLoading={isLoading}
                error={null}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationPage;

