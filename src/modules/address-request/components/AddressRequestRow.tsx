import React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { AddressRequest } from '../types';
import UserCard from './UserCard';
import ActionButtons from './ActionButtons';
import MessageAddIcon from "@/assets/icons/message-add-02.svg?react"
import { useMediaQuery } from '@/hooks/useMediaQuery';

interface AddressRequestRowProps {
  addressRequest: AddressRequest;
  onAccept?: (requestId: string) => void;
  onDecline?: (requestId: string) => void;
  onMore?: (requestId: string) => void;
  showActions?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function AddressRequestRow({
  addressRequest,
  onAccept,
  onDecline,
  onMore,
  showActions = true,
  size = 'md',
  className
}: AddressRequestRowProps) {
  // Check if screen size is up to 1480px for percentage-based layout
  const isLargeScreenUpTo1480 = useMediaQuery('(min-width: 1254px) and (max-width: 1480px)');
  
  // Check if screen size is up to 1253px for two-row layout
  const isLargeScreenUpTo1253 = useMediaQuery('(min-width: 1024px) and (max-width: 1253px)');
  
  // Check if screen size is up to 1023px for two-row layout (tablets and small laptops)
  const isScreenUpTo1023 = useMediaQuery('(min-width: 640px) and (max-width: 1023px)');
  
  // Check if screen size is mobile (below 640px)
  const isMobile = useMediaQuery('(max-width: 639px)');
  
  const handleAccept = () => onAccept?.(addressRequest.id);
  const handleDecline = () => onDecline?.(addressRequest.id);

  // Determine if this is a status-based row (accepted, declined, completed)
  const isStatusRow = addressRequest.status === 'accepted' || addressRequest.status === 'declined' || addressRequest.status === 'completed';
  
  // Get status-specific styling and content
  const getStatusConfig = () => {
    switch (addressRequest.status) {
      case 'accepted':
        return {
          bgColor: 'bg-[#FAFAFC]',
          borderColor: 'border-[#ECEDF3]',
          buttonText: 'Accepted',
          count: 1 // This would come from addressRequestsSummary
        };
      case 'declined':
        return {
          bgColor: 'bg-[#FFE4E633]',
          borderColor: 'border-[#EB5959]',
          buttonText: 'Declined',
          count: 1 // This would come from addressRequestsSummary
        };
      case 'completed':
        return {
          bgColor: 'bg-[#ECEDF3]',
          borderColor: 'border-[#3FA23F]',
          buttonText: 'Completed',
          count: 1 // This would come from addressRequestsSummary
        };
      default:
        return {
          bgColor: 'bg-[#F5F6FC]',
          borderColor: 'border-[#2569F6]',
          buttonText: '',
          count: 0
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <div className={cn(
             'p-4  transition-colors rounded-lg py-2',
       isStatusRow ? `${statusConfig.bgColor} ${statusConfig.borderColor} dark:bg-background dark:border-border` : 'bg-[#F5F6FC] dark:bg-background border border-[#2569F6] dark:border-border',
       addressRequest.status === 'accepted' && 'bg-[#E3FFE833]',
      addressRequest.status === 'declined' && '',
       className
    )}>
      <div className={cn(
        "flex flex-col sm:flex-col lg:flex-row items-start lg:items-center gap-4",
        isLargeScreenUpTo1253 && "flex-col",
        isScreenUpTo1023 && "flex-col"
      )}>
        {/* Left Column - Requester Profile */}
        <div className={cn(
          "flex-1 flex items-center gap-3 w-full lg:w-auto",
          isScreenUpTo1023 && "!w-full",
          isLargeScreenUpTo1253 && "!w-full",
          isLargeScreenUpTo1480 && "!flex-[0_0_28%] !max-w-[28%] !w-[28%]"
        )}>
          <UserCard 
            user={addressRequest.requester} 
            size={size}
            showConnection={true}
            showRole={true}
          />
        </div>
        
        {/* Middle Screen Layout - Two rows for tablets and foldables (iPad Pro and related) */}
        <div className={cn(
          "flex-1 hidden sm:flex lg:hidden flex-col w-full gap-4",
          isLargeScreenUpTo1253 && "!flex !flex-col",
          isScreenUpTo1023 && "!flex !flex-row",
          isMobile && "!hidden"
        )}>
          {/* For screens <= 1023px: Single row with all elements */}
          {isScreenUpTo1023 ? (
            <div className="flex items-center justify-between w-full gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "text-base text-sm font-normal rounded-[0.25rem]",
                    addressRequest.status === 'pending' ? 'text-[#4D506B] bg-[#E5F1FB] dark:text-blue-300 dark:bg-blue-950/30 px-2 py-1 h-[24px] w-[86px]' : 
                    addressRequest.status === 'accepted' ? 'text-[#4D506B] bg-[#DFF9E5] dark:text-green-300 dark:bg-green-950/30 px-2 py-1 h-[24px] w-[86px]' :
                    addressRequest.status === 'declined' ? 'text-[#4D506B] bg-[#FFF1F1] dark:text-red-300 dark:bg-red-950/30 px-2 py-1 h-[24px] w-[86px]' :
                    'text-foreground dark:text-foreground'
                  )}>
                    {addressRequest.status}
                  </span>
                </div>
                <span className="text-sm text-muted-foreground dark:text-muted-foreground">
                  {addressRequest.timestamp}
                </span>
              </div>
              
              <div className="flex items-center gap-3">
                {isStatusRow ? (
                                      <div className="flex items-center gap-2">
                                            <button
                        className={cn(
                          'h-7 px-3 w-[86.67px] text-xs font-medium rounded border transition-colors',
                          addressRequest.status === 'accepted' && 'border-[#3FA23F] text-[#3FA23F] hover:bg-[#3FA23F]/10 dark:hover:bg-[#3FA23F]/20',
                          addressRequest.status === 'declined' && 'border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30',
                          addressRequest.status === 'completed' && 'border-[#3FA23F] text-[#3FA23F] hover:bg-[#3FA23F]/10 dark:hover:bg-[#3FA23F]/20'
                        )}
                      >
                      {statusConfig.buttonText}
                    </button>
                  </div>
                ) : (
                  <ActionButtons
                    onAccept={onAccept ? handleAccept : undefined}
                    onDecline={onDecline ? handleDecline : undefined}
                    size="sm"
                    layout="horizontal"
                    className='gap-2'
                  />
                )}
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                >
                  <MessageAddIcon className="h-8 w-8 size-8 text-primary" />
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Row 1: Request Price + Timestamp */}
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                <span className={cn(
                  "text-base text-sm font-normal rounded-[0.25rem]",
                  addressRequest.status === 'pending' ? 'text-[#4D506B] bg-[#E5F1FB] dark:text-blue-300 dark:bg-blue-950/30 px-2 py-1 h-[24px] w-[86px]' : 
                  addressRequest.status === 'accepted' ? 'text-[#4D506B] bg-[#DFF9E5] dark:text-green-300 dark:bg-green-950/30 px-2 py-1 h-[24px] w-[86px]' :
                  addressRequest.status === 'declined' ? 'text-[#4D506B] bg-[#FFF1F1] dark:text-red-300 dark:bg-red-950/30 px-2 py-1 h-[24px] w-[86px]' :
                  'text-foreground dark:text-foreground'
                )}>
                  {addressRequest.status}
                </span>
                </div>
                <span className="text-sm text-muted-foreground dark:text-muted-foreground">
                  {addressRequest.timestamp}
                </span>
              </div>
              
              {/* Row 2: Action Buttons and Message Icon */}
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  {isStatusRow ? (
                    <div className="flex items-center gap-2">
                      <button
                        className={cn(
                          'h-7 px-3 w-[173.34px] text-xs font-medium rounded border transition-colors',
                          addressRequest.status === 'accepted' && 'border-[#3FA23F] text-[#3FA23F] hover:bg-[#3FA23F]/10 dark:hover:bg-[#3FA23F]/20',
                          addressRequest.status === 'declined' && 'border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30',
                          addressRequest.status === 'completed' && 'border-[#3FA23F] text-[#3FA23F] hover:bg-[#3FA23F]/10 dark:hover:bg-[#3FA23F]/20'
                        )}
                      >
                        {statusConfig.buttonText}
                      </button>
                    </div>
                  ) : (
                    <ActionButtons
                      onAccept={onAccept ? handleAccept : undefined}
                      onDecline={onDecline ? handleDecline : undefined}
                      size="sm"
                      layout="horizontal"
                      className='gap-2'
                    />
                  )}
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                >
                  <MessageAddIcon className="h-8 w-8 size-8 text-primary" />
                </Button>
              </div>
            </>
          )}
        </div>
        
        {/* Original Center Column - Hidden on tablet screens, visible on others */}
        <div className={cn(
          "flex-1 flex sm:hidden lg:flex lg:flex-col items-start lg:items-center justify-between lg:justify-center text-start lg:text-center gap-2 w-full lg:w-auto",
          isLargeScreenUpTo1253 && "!hidden",
          isLargeScreenUpTo1480 && "!flex-[0_0_28%] !max-w-[28%] !w-[28%] "
        )}>
          <div className={cn(
            "flex items-center justify-start lg:w-full",
            isLargeScreenUpTo1480 && "!justify-center"
            )}>
                          <span className={cn(
                "text-base text-sm font-normal rounded-[0.25rem]",
                addressRequest.status === 'pending' ? 'text-[#4D506B] bg-[#E5F1FB] dark:text-blue-300 dark:bg-blue-950/30 px-2 py-1 h-[24px] w-[86px]' : 
                addressRequest.status === 'accepted' ? 'text-[#4D506B] bg-[#DFF9E5] dark:text-green-300 dark:bg-green-950/30 px-2 py-1 h-[24px] w-[86px]' :
                addressRequest.status === 'declined' ? 'text-[#4D506B] bg-[#FFF1F1] dark:text-red-300 dark:bg-red-950/30 px-2 py-1 h-[24px] w-[86px]' :
                'text-foreground dark:text-foreground'
              )}>
              {addressRequest.status}
            </span>
          </div>
          
          {/* Timestamp - Show on same row as request price on mobile only */}
          <div className="flex lg:hidden items-center justify-end non-wrap">
            <span className="text-sm text-muted-foreground dark:text-muted-foreground w-fit">
              {addressRequest.timestamp}
            </span>
          </div>
        </div>
        
        {/* Original Right Column - Hidden on tablet screens, visible on others */}
        <div className={cn(
          "flex-1 flex flex-col sm:hidden lg:flex lg:flex-row items-start lg:items-center gap-2 w-full lg:w-auto lg:gap-6",
          isLargeScreenUpTo1253 && "!hidden",
          isLargeScreenUpTo1480 && "!flex-1"
        )}>
          {/* Sub-column 1: Timestamp - Hidden on mobile/tablet, shown on desktop */}
          <div className="hidden lg:flex flex-1 justify-end">
            <span className="text-xs text-muted-foreground dark:text-muted-foreground">
              {addressRequest.timestamp}
            </span>
          </div>
          
          {/* Sub-column 2: Amount + Buttons */}
          <div className="flex-1 lg:flex-1 flex items-center gap-3 lg:gap-2 justify-start lg:justify-end w-full lg:w-auto">

            {isStatusRow ? (
              // Status-based row: show status button
                             <button
                 className={cn(
                   'h-7 px-3 w-[163.5px] lg:w-full text-xs font-medium rounded border transition-colors',
                   addressRequest.status === 'accepted' && 'border-[#3FA23F] text-[#3FA23F] hover:bg-[#3FA23F]/10 dark:hover:bg-[#3FA23F]/20',
                   addressRequest.status === 'declined' && 'border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30',
                   addressRequest.status === 'completed' && 'border-[#3FA23F] text-[#3FA23F] hover:bg-[#3FA23F]/10 dark:hover:bg-[#3FA23F]/20'
                 )}
               >
                {statusConfig.buttonText}
              </button>
            ) : (
              // Default row: show all action buttons
              <>
                {showActions && (onAccept || onDecline) && (
                  <div className="flex-1 flex items-center justify-start lg:justify-end gap-2">
                    <ActionButtons
                      onAccept={onAccept ? handleAccept : undefined}
                      onDecline={onDecline ? handleDecline : undefined}
                      size="sm"
                      layout="horizontal"
                      className='gap-2 w-full lg:w-full'
                    />
                  </div>
                )}
              </>
            )}
            
            {/* Sub-column 3: Icon */}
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
  );
}

