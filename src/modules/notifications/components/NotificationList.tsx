import React from "react";
import NotificationItem from "./NotificationItem";
import NotificationSkeleton from "./NotificationSkeleton";
import type { Notification } from "../types/notification";
import { useIsMobile } from "@/hooks/use-mobile";

interface NotificationListProps {
  notifications: Notification[];
  isLoading: boolean;
  error?: any;
}

const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  isLoading,
  error,
}) => {
  const isMobile = useIsMobile();

  // Show skeleton loading state
  if (isLoading) {
    return (
      <div className={`${isMobile ? 'p-2' : 'p-4'} space-y-3 h-full flex flex-col`}>
        <div className="flex-1 space-y-3">
          {Array.from({ length: isMobile ? 3 : 5 }).map((_, index) => (
            <NotificationSkeleton key={index} />
          ))}
        </div>
        {/* Fill remaining space with additional skeletons to ensure full height coverage */}
        <div className="flex-1 space-y-3">
          {Array.from({ length: isMobile ? 4 : 6 }).map((_, index) => (
            <NotificationSkeleton key={`extra-${index}`} />
          ))}
        </div>
      </div>
    );
  }

  // Show empty state if no notifications
  if (!notifications || notifications.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <div className="text-center">
          <svg className={`${isMobile ? 'w-8 h-8' : 'w-12 h-12'} mx-auto mb-2 text-muted-foreground`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4 19h6v-6H4v6zM4 5h6V4a1 1 0 00-1-1H5a1 1 0 00-1 1v1zm0 6h6V9H4v2zm0 4h6v-2H4v2z" />
          </svg>
          <p className={`${isMobile ? 'text-sm' : 'text-base'}`}>No notifications yet</p>
          <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>You're all caught up!</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <div className="text-center">
          <svg className={`${isMobile ? 'w-8 h-8' : 'w-12 h-12'} mx-auto mb-2 text-muted-foreground`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <p className={`${isMobile ? 'text-sm' : 'text-base'}`}>Failed to load notifications</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-0 ${isMobile ? 'space-y-2' : 'space-y-0'}`}>
      {notifications.map((notification, index) => (
        <NotificationItem key={notification.id} notification={notification} />
      ))}
    </div>
  );
};

export default NotificationList;
