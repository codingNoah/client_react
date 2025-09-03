import React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ConnectionRequest, ConnectionSuggestion } from '../types';
import { Eye, Share, MoreHorizontal } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import UserCard from './UserCard';
import ActionButtons from './ActionButtons';
import MessageAddIcon from "@/assets/icons/message-add-02.svg?react"
import ViewIcon from "@/assets/icons/view.svg?react"

interface ConnectionRowProps {
  connection?: ConnectionRequest;
  suggestion?: ConnectionSuggestion;
  onAccept?: (id: string) => void;
  onDecline?: (id: string) => void;
  onInvite?: (id: string) => void;
  onViewProfile?: (id: string) => void;
  onShare?: (id: string) => void;
  onMore?: (id: string) => void;
  showActions?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function ConnectionRow({
  connection,
  suggestion,
  onAccept,
  onDecline,
  onInvite,
  onViewProfile,
  onShare,
  onMore,
  showActions = true,
  size = 'md',
  className
}: ConnectionRowProps) {
  // Check if screen size is up to 1480px for percentage-based layout
  const isLargeScreenUpTo1480 = useMediaQuery('(min-width: 1254px) and (max-width: 1480px)');
  
  // Check if screen size is up to 1253px for two-row layout
  const isLargeScreenUpTo1253 = useMediaQuery('(min-width: 1024px) and (max-width: 1253px)');
  
  // Check if screen size is up to 1023px for two-row layout (tablets and small laptops)
  const isScreenUpTo1023 = useMediaQuery('(min-width: 640px) and (max-width: 1023px)');
  
  // Check if screen size is mobile (below 640px)
  const isMobile = useMediaQuery('(max-width: 639px)');
  
  const data = connection || suggestion;
  if (!data) return null;

  const handleAccept = () => onAccept?.(data.id);
  const handleDecline = () => onDecline?.(data.id);
  const handleInvite = () => onInvite?.(data.id);
  const handleViewProfile = () => onViewProfile?.(data.id);
  const handleShare = () => onShare?.(data.id);
  const handleMore = () => onMore?.(data.id);

  // Determine if this is a connection request or suggestion
  const isRequest = !!connection;
  const isSuggestion = !!suggestion;



  return (
    <div className={cn(
      'p-4 transition-colors rounded-lg py-2 bg-[#F5F6FC] dark:bg-background border border-border',
      className
    )}>
      <div className={cn(
        "flex flex-col sm:flex-col lg:flex-row items-start lg:items-center gap-4",
        isLargeScreenUpTo1253 && "!flex-col",
        isScreenUpTo1023 && "!flex-col"
      )}>
        {/* Left Column - User Profile */}
        <div className={cn(
          "flex-1 flex items-center gap-3 w-full lg:w-auto",
          isScreenUpTo1023 && "!w-full",
          isLargeScreenUpTo1253 && "!w-full",
          isLargeScreenUpTo1480 && "!flex-[0_0_28%] !max-w-[28%] !w-[28%]"
        )}>
          <UserCard 
            user={data.user} 
            mutualConnections={data.mutualConnections}
            size={size}
            showConnection={true}
            showRole={true}
            showMutualConnections={true}
          />
        </div>
        
                 {/* Right Column - Action Buttons, Icons, and Timestamp */}
         <div className={cn(
           "flex-1 flex flex-col sm:flex-row items-end sm:items-center justify-end gap-2 sm:gap-4 w-full lg:w-auto",
           isLargeScreenUpTo1480 && "!flex-1",
           isLargeScreenUpTo1253 && "!w-full"
         )}>
           {/* Timestamp - In front of action buttons on desktop, hidden on mobile */}
           {isRequest && (
             <span className="hidden sm:block text-sm text-muted-foreground dark:text-muted-foreground whitespace-nowrap">
               {connection.timestamp}
             </span>
           )}
           
           {/* Action Buttons - Full width on mobile for requests, inline for suggestions */}
           {showActions && isRequest && (
             <div className="w-full sm:w-auto">
               <ActionButtons
                 onAccept={handleAccept}
                 onDecline={handleDecline}
                 size="sm"
                 layout="horizontal"
                 className='gap-2 w-full sm:w-auto'
               />
             </div>
           )}
           
           {/* Invite Button and Icons - Row on mobile, inline on desktop */}
           <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
             {/* Timestamp - Only visible on mobile, hidden on desktop (desktop version is above) */}
             {isRequest && (
               <span className="text-sm text-muted-foreground dark:text-muted-foreground whitespace-nowrap sm:hidden">
                 {connection.timestamp}
               </span>
             )}
             
             {/* Invite Button - Only for suggestions, inline with icons on mobile */}
             {showActions && !isRequest && (
               <Button
                 onClick={handleInvite}
                 variant="outline"
                 className="!w-auto sm:!w-[237px] !h-[34px] !px-4 !py-1.5 !rounded-[4px] !border-2 border-[#2237C6] text-[#2237C6] hover:bg-[#2237C6]/10 dark:hover:bg-[#2237C6]/20 dark:border-[#2237C6] dark:text-[#2237C6] font-['Poppins'] font-semibold text-sm leading-[22px] flex-shrink-0"
               >
                 Invite to Connect
               </Button>
             )}
             
             {/* Icons */}
             <div className="flex items-center gap-1 flex-shrink-0 ml-4 sm:ml-0">
                <div className="flex justify-start lg:justify-end ml-auto lg:ml-0">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 size-8"
                    >
                        <ViewIcon className="size-6 text-primary" />
                    </Button>
                </div>
               <div className="flex justify-start lg:justify-end ml-auto lg:ml-0">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                    >
                        <MessageAddIcon className="h-8 w-8 size-8 text-primary" />
                    </Button>
                </div>
             </div>
           </div>
         </div>
      </div>
    </div>
  );
}
