import React, { useState, useEffect } from "react";
import NotificationList from "./NotificationList";
import { useNotifications } from "../hooks/useNotifications";
import envelopeIcon from "@/assets/envelope.webp";
import openEmailIcon from "@/assets/open-email.png";
import { ExternalLink } from "lucide-react";
import { useNavigate } from "react-router";
import { useIsMobile } from "@/hooks/use-mobile";

interface NotificationPopoverContentProps {
  onClose?: () => void;
}

const NotificationPopoverContent: React.FC<NotificationPopoverContentProps> = ({ onClose }) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  
  const { notifications } = useNotifications();
  const [isLoading, setIsLoading] = useState(true);

  // Simulate loading delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000); // Show skeleton for 2 seconds

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    if (onClose) {
      onClose();
    }
  };

  return (
    <div className={`w-full md:w-[30rem] bg-card shadow-2xl border border-border rounded-tl-2xl rounded-tr-2xl flex flex-col ${
      isMobile ? 'h-[calc(100dvh-3.75rem)]' : 'h-[calc(100vh-4.75rem)]'
    }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:p-6 border-b border-border bg-surface-1 flex-shrink-0">
          <h2 className="text-lg md:text-xl font-semibold text-foreground">Notifications</h2>
          <div className="flex items-center space-x-3">
            <img src={envelopeIcon} alt="Envelope" className="w-6 h-6 md:w-8 md:h-8" />
            <img src={openEmailIcon} alt="Open Email" className="w-6 h-6 md:w-8 md:h-8" />
            <ExternalLink className="w-6 h-6 md:w-8 md:h-8 text-muted-foreground hover:text-foreground transition-colors cursor-pointer" 
            onClick={() => {
              onClose?.();
              navigate('/notifications');
            }}
            />
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto min-h-0">
          <NotificationList 
            notifications={notifications}
            isLoading={isLoading}
            error={null}
          />
        </div>
    </div>
  );
};

export default NotificationPopoverContent;
