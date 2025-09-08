import React from "react";
import type { Notification } from "../types/notification";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import envelopeIcon from "@/assets/envelope.webp";
import openEmailIcon from "@/assets/open-email.png";
import defaultProfile from "@/assets/default_profile.webp";
import { useMediaQuery } from "@/hooks/useMediaQuery";

interface NotificationItemProps {
  notification: Notification;
}

const NotificationItem: React.FC<NotificationItemProps> = ({ notification }) => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const isTablet = useMediaQuery("(max-width: 1024px)");

  const formatTimestamp = (timestamp: string) => {
    const now = new Date();
    const timestampDate = new Date(timestamp);
    const diff = now.getTime() - timestampDate.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return timestampDate.toLocaleDateString();
  };

  const handleAction = () => {
    if (notification.actionUrl) {
      // Navigate to the action URL
      window.location.href = notification.actionUrl;
    }
  };

  // Get action buttons based on notification type
  const getActionButtons = () => {
    // Mobile: Smaller buttons with responsive sizing
    const buttonClasses = isMobile 
      ? "w-[70px] h-[30px] px-2 py-1 text-xs"
      : "w-[82px] h-[34px] px-4 py-1.5";

    switch (notification.type) {
      case "properties":
        if (notification.category === "offers") {
          return (
            <>
              <Button 
                size="sm" 
                className={`${buttonClasses} rounded border border-[#22973F] bg-[#DFF9E5] text-[#22973F] !text-[#22973F] hover:bg-[#DFF9E5]/80 transition-colors`}
              >
                Accept
              </Button>
              <Button 
                size="sm" 
                className={`${buttonClasses} rounded border border-blue-500 bg-[#CCE0FF] text-blue-600 hover:bg-[#CCE0FF]/80 transition-colors`}
              >
                Counter
              </Button>
              <Button 
                size="sm" 
                className={`${buttonClasses} rounded border border-[#CB1432] bg-[#FFE4E4] text-[#CB1432] hover:bg-[#FFE4E4]/80 transition-colors`}
              >
                Decline
              </Button>
            </>
          );
        }
        break;
      case "networking":
        if (notification.category === "connection_requests") {
          return (
            <>
              <Button 
                size="sm" 
                className={`${buttonClasses} rounded border border-[#22973F] bg-[#DFF9E5] text-[#22973F] !text-[#22973F] hover:bg-[#DFF9E5]/80 transition-colors`}
              >
                Accept
              </Button>
              <Button 
                size="sm" 
                className={`${buttonClasses} rounded border border-[#CB1432] bg-[#FFE4E4] text-[#CB1432] hover:bg-[#FFE4E4]/80 transition-colors`}
              >
                Decline
              </Button>
            </>
          );
        }
        break;
      case "messaging":
        if (notification.category === "address_requests") {
          return (
            <>
              <Button 
                size="sm" 
                className={`${buttonClasses} rounded border border-[#22973F] bg-[#DFF9E5] text-[#22973F] !text-[#22973F] hover:bg-[#DFF9E5]/80 transition-colors`}
              >
                Accept
              </Button>
              <Button 
                size="sm" 
                className={`${buttonClasses} rounded border border-[#CB1432] bg-[#FFE4E4] text-[#CB1432] hover:bg-[#FFE4E4]/80 transition-colors`}
              >
                Decline
              </Button>
            </>
          );
        }
        break;
    }
    
    // Default action button
    return (
      <Button size="sm" variant="outline" onClick={handleAction}>
        {notification.actionText || "View"}
      </Button>
    );
  };

  return (
    <div className={`flex items-start space-x-3 ${isMobile ? 'p-3' : 'p-4'} rounded-lg transition-colors ${
      notification.isRead ? 'bg-card' : 'bg-background'
    }`}>
      {/* Avatar - Responsive sizing */}
      <div className="flex-shrink-0">
        <Avatar className={`${isMobile ? 'h-10 w-10' : 'h-12 w-12'}`}>
          <AvatarImage src={notification.avatar || defaultProfile} alt={notification.senderName} />
          <AvatarFallback className="bg-muted text-muted-foreground text-sm font-medium">
            <img src={defaultProfile} alt="Default Profile" className="w-full h-full object-cover" />
          </AvatarFallback>
        </Avatar>
      </div>
      
      {/* Content */}
      <div className="flex-1 space-y-3 min-w-0">
        {/* Main notification text - Responsive text sizing */}
        <div className="space-y-1">
          <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-foreground leading-tight`}>
            <span className="font-semibold">{notification.senderName}</span>
            {" "}{notification.description}
          </p>
        </div>
        
        {/* Metadata line - Responsive text sizing */}
        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
          <span className={isMobile ? 'text-xs' : 'text-xs'}>{formatTimestamp(notification.timestamp)}</span>
          <span className="w-1 h-1 bg-muted-foreground rounded-full"></span>
          <span className={`capitalize ${isMobile ? 'text-xs' : 'text-xs'}`}>{notification.category.replace('_', ' ')}</span>
        </div>
        
        {/* Action buttons - Responsive spacing */}
        <div className={`flex flex-wrap gap-2 pt-1 ${isMobile ? 'gap-1' : 'gap-2'}`}>
          {getActionButtons()}
        </div>
      </div>
      
      {/* Read/Unread indicator - Responsive sizing */}
      <div className="flex-shrink-0 mt-2">
        <img 
          src={notification.isRead ? openEmailIcon : envelopeIcon} 
          alt={notification.isRead ? "Read" : "Unread"} 
          className={`${isMobile ? 'w-5 h-5' : 'w-6 h-6'}`} 
        />
      </div>
    </div>
  );
};

export default NotificationItem;
