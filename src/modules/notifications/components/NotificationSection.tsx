import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import { useIsMobile } from "@/hooks/use-mobile";
import NotificationIcon from "./NotificationIcon";
import NotificationPopoverContent from "./NotificationPopoverContent";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const NotificationSection: React.FC = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  
  const unreadCount = useSelector((state: RootState) => state.notifications.unreadCount);

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button className="text-warning hover:text-warning/80 relative p-2 transition-colors">
          <NotificationIcon />
          {unreadCount > 0 && (
            <span className="bg-error text-primary-foreground absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent 
        className={`w-auto p-0 border-0 shadow-none bg-transparent max-w-none ${
          isMobile ? 'w-full max-w-[100vw]' : ''
        }`}
        align={isMobile ? "start" : "end"}
        side="bottom" 
        sideOffset={isMobile ? 4 : 2}
        onOpenAutoFocus={(e) => e.preventDefault()}
        style={{ 
          width: 'auto', 
          minWidth: isMobile ? '100vw' : '20rem', 
          maxWidth: isMobile ? '100vw' : '30rem',
          left: isMobile ? '0' : 'auto',
          right: isMobile ? '0' : 'auto',
          transform: isMobile ? 'none' : 'translateY(-8px) translateX(12px)'
        }}
      >
        {/* Triangle Pointer - only show on desktop */}
        {!isMobile && (
          <div className="flex justify-end pr-4 mb-1">
            <svg
              width="22"
              height="17"
              viewBox="0 0 22 17"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-[1.5rem] w-[2rem] text-card"
            >
              <path d="M11 0L21.3923 16.5H0.607696L11 0Z" fill="currentColor"/>
            </svg>
          </div>
        )}
        <NotificationPopoverContent onClose={() => setIsOpen(false)} />
      </PopoverContent>
    </Popover>
  );
};

export default NotificationSection;
