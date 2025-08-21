import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const NotificationSkeleton: React.FC = () => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const isTablet = useMediaQuery("(max-width: 1024px)");

  return (
    <div className={`flex items-start space-x-3 rounded-lg bg-card ${isMobile ? 'p-3' : 'p-4'}`}>
      {/* Circular avatar skeleton - Responsive sizing */}
      <Skeleton className={`${isMobile ? 'h-10 w-10' : 'h-12 w-12'} rounded-full flex-shrink-0`} />
      
      {/* Content skeleton */}
      <div className="flex-1 space-y-3 min-w-0">
        {/* Main text skeleton - longer bar */}
        <Skeleton className={`${isMobile ? 'h-3' : 'h-4'} w-full`} />
        
        {/* Metadata line skeleton */}
        <div className="flex items-center space-x-2">
          <Skeleton className={`${isMobile ? 'h-2.5' : 'h-3'} w-20`} />
          <Skeleton className="w-1 h-1 rounded-full" />
          <Skeleton className={`${isMobile ? 'h-2.5' : 'h-3'} w-16`} />
        </div>
        
        {/* Action buttons skeleton - Responsive sizing */}
        <div className={`flex space-x-2 pt-1 ${isMobile ? 'space-x-1' : 'space-x-2'}`}>
          <Skeleton className={`${isMobile ? 'h-7 w-14' : 'h-8 w-16'}`} />
          <Skeleton className={`${isMobile ? 'h-7 w-16' : 'h-8 w-20'}`} />
          <Skeleton className={`${isMobile ? 'h-7 w-14' : 'h-8 w-16'}`} />
        </div>
      </div>
      
      {/* Read/Unread indicator skeleton - Responsive sizing */}
      <Skeleton className={`${isMobile ? 'w-5 h-5' : 'w-6 h-6'} rounded flex-shrink-0 mt-2`} />
    </div>
  );
};

export default NotificationSkeleton;
