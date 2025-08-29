import React from 'react';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, MessageSquarePlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Offer } from '../types';
import UserCard from './UserCard';
import ActionButtons from './ActionButtons';
import StatusBadge from './StatusBadge';
import MessageAddIcon from "@/assets/icons/message-add-02.svg?react"
import { useMediaQuery } from '@/hooks/useMediaQuery';

interface OfferRowProps {
  offer: Offer;
  onAccept?: (offerId: string) => void;
  onCounter?: (offerId: string) => void;
  onDecline?: (offerId: string) => void;
  onMore?: (offerId: string) => void;
  showActions?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function OfferRow({
  offer,
  onAccept,
  onCounter,
  onDecline,
  onMore,
  showActions = true,
  size = 'md',
  className
}: OfferRowProps) {
  // Check if screen size is up to 1480px for percentage-based layout
  const isLargeScreenUpTo1480 = useMediaQuery('(min-width: 1254px) and (max-width: 1480px)');
  
  // Check if screen size is up to 1253px for two-row layout
  const isLargeScreenUpTo1253 = useMediaQuery('(min-width: 1024px) and (max-width: 1253px)');
  
  // Check if screen size is up to 1023px for two-row layout (tablets and small laptops)
  const isScreenUpTo1023 = useMediaQuery('(min-width: 640px) and (max-width: 1023px)');
  
  // Check if screen size is mobile (below 640px)
  const isMobile = useMediaQuery('(max-width: 639px)');
  
  const handleAccept = () => onAccept?.(offer.id);
  const handleCounter = () => onCounter?.(offer.id);
  const handleDecline = () => onDecline?.(offer.id);

  // Determine if this is a status-based row (countered, declined, accepted)
  const isStatusRow = offer.status === 'countered' || offer.status === 'declined' || offer.status === 'accepted';
  
  // Get status-specific styling and content
  const getStatusConfig = () => {
    switch (offer.status) {
      case 'countered':
        return {
          bgColor: 'bg-[#FAFAFC]',
          borderColor: 'border-[#ECEDF3]',
          buttonText: 'Countered',
          count: 1 // This would come from offersSummary
        };
      case 'declined':
        return {
          bgColor: 'bg-[#FFE4E633]',
          borderColor: 'border-[#EB5959]',
          buttonText: 'Declined',
          count: 1 // This would come from offersSummary
        };
      case 'accepted':
        return {
          bgColor: 'bg-[#ECEDF3]',
          borderColor: 'border-[#3FA23F]',
          buttonText: 'Accepted',
          count: 1 // This would come from offersSummary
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
      offer.status === 'countered' && 'blur-[0.6px] opacity-60',
      offer.status === 'declined' && 'blur-[0.6px] opacity-60',
      className
    )}>
      <div className={cn(
        "flex flex-col sm:flex-col lg:flex-row items-start lg:items-center gap-4",
        isLargeScreenUpTo1253 && "flex-col",
        isScreenUpTo1023 && "flex-col"
      )}>
        {/* Left Column - Buyer Profile */}
        <div className={cn(
          "flex-1 flex items-center gap-3 w-full lg:w-auto",
          isScreenUpTo1023 && "!w-full",
          isLargeScreenUpTo1253 && "!w-full",
          isLargeScreenUpTo1480 && "!flex-[0_0_28%] !max-w-[28%] !w-[28%]"
        )}>
          <UserCard 
            user={offer.buyer} 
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
                  <span className="text-sm text-[#6B6C7E] dark:text-muted-foreground font-semibold">
                    Offer Price:
                  </span>
                  <span className="font-bold text-foreground dark:text-foreground text-base">
                    {offer.offerPrice}
                  </span>
                </div>
                <span className="text-sm text-muted-foreground dark:text-muted-foreground">
                  {offer.timestamp}
                </span>
              </div>
              
              <div className="flex items-center gap-3">
                {isStatusRow ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground dark:text-muted-foreground">
                      {statusConfig.count} offer{statusConfig.count !== 1 ? 's' : ''} {offer.status === 'countered' ? 'countered' : offer.status === 'declined' ? 'declined' : 'accepted'}
                    </span>
                    <button
                      className={cn(
                        'h-7 px-3 w-[86.67px] text-xs font-medium rounded border transition-colors',
                        offer.status === 'countered' && 'border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30',
                        offer.status === 'declined' && 'border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30',
                        offer.status === 'accepted' && 'border-[#3FA23F] text-[#3FA23F] hover:bg-[#3FA23F]/10 dark:hover:bg-[#3FA23F]/20'
                      )}
                    >
                      {statusConfig.buttonText}
                    </button>
                  </div>
                ) : (
                  <ActionButtons
                    onAccept={onAccept ? handleAccept : undefined}
                    onCounter={onCounter ? handleCounter : undefined}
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
              {/* Row 1: Offer Price + Timestamp */}
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-[#6B6C7E] dark:text-muted-foreground font-semibold">
                    Offer Price:
                  </span>
                  <span className="font-bold text-foreground dark:text-foreground text-base">
                    {offer.offerPrice}
                  </span>
                </div>
                <span className="text-sm text-muted-foreground dark:text-muted-foreground">
                  {offer.timestamp}
                </span>
              </div>
              
              {/* Row 2: Action Buttons and Message Icon */}
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  {isStatusRow ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground dark:text-muted-foreground">
                        {statusConfig.count} offer{statusConfig.count !== 1 ? 's' : ''} {offer.status === 'countered' ? 'countered' : offer.status === 'declined' ? 'declined' : 'accepted'}
                      </span>
                      <button
                        className={cn(
                          'h-7 px-3 w-[86.67px] text-xs font-medium rounded border transition-colors',
                          offer.status === 'countered' && 'border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30',
                          offer.status === 'declined' && 'border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30',
                          offer.status === 'accepted' && 'border-[#3FA23F] text-[#3FA23F] hover:bg-[#3FA23F]/10 dark:hover:bg-[#3FA23F]/20'
                        )}
                      >
                        {statusConfig.buttonText}
                      </button>
                    </div>
                  ) : (
                    <ActionButtons
                      onAccept={onAccept ? handleAccept : undefined}
                      onCounter={onCounter ? handleCounter : undefined}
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
          isLargeScreenUpTo1480 && "!flex-[0_0_28%] !max-w-[28%] !w-[28%]"
        )}>
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#6B6C7E] dark:text-muted-foreground font-semibold">
              Offer Price:
            </span>
            <span className="font-bold text-foreground dark:text-foreground text-base">
              {offer.offerPrice}
            </span>
          </div>
          
          {/* Timestamp - Show on same row as offer price on mobile only */}
          <div className="flex lg:hidden items-center justify-end">
            <span className="text-sm text-muted-foreground dark:text-muted-foreground">
              {offer.timestamp}
            </span>
          </div>
        </div>
        
        {/* Original Right Column - Hidden on tablet screens, visible on others */}
        <div className={cn(
          "flex-1 flex flex-col sm:hidden lg:flex lg:flex-row items-start lg:items-center gap-2 w-full lg:w-auto",
          isLargeScreenUpTo1253 && "!hidden",
          isLargeScreenUpTo1480 && "!flex-1"
        )}>
          {/* Sub-column 1: Timestamp - Hidden on mobile/tablet, shown on desktop */}
          <div className="hidden lg:flex flex-1 justify-end">
            <span className="text-xs text-muted-foreground dark:text-muted-foreground">
              {offer.timestamp}
            </span>
          </div>
          
          {/* Sub-column 2: Amount + Buttons */}
          <div className="flex-1 lg:flex-2 flex items-center gap-3 lg:gap-2 justify-start lg:justify-end w-full lg:w-auto">
            {isStatusRow && (
              <span className="text-xs text-muted-foreground dark:text-muted-foreground flex flex-1 justify-start lg:justify-end">
                {statusConfig.count} offer{statusConfig.count !== 1 ? 's' : ''} {offer.status === 'countered' ? 'countered' : offer.status === 'declined' ? 'declined' : 'accepted'}
              </span>
            )}
            {isStatusRow ? (
              // Status-based row: show status button
              <button
                className={cn(
                  'h-7 px-3 w-[86.67px] text-xs font-medium rounded border transition-colors',
                  offer.status === 'countered' && 'border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30',
                  offer.status === 'declined' && 'border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30',
                  offer.status === 'accepted' && 'border-[#3FA23F] text-[#3FA23F] hover:bg-[#3FA23F]/10 dark:hover:bg-[#3FA23F]/20'
                )}
              >
                {statusConfig.buttonText}
              </button>
            ) : (
              // Default row: show all action buttons
              <>
                {showActions && (onAccept || onCounter || onDecline) && (
                  <div className="flex-1 flex items-center justify-start lg:justify-end gap-2">
                    <ActionButtons
                      onAccept={onAccept ? handleAccept : undefined}
                      onCounter={onCounter ? handleCounter : undefined}
                      onDecline={onDecline ? handleDecline : undefined}
                      size="sm"
                      layout="horizontal"
                      className='gap-2 w-full lg:w-auto'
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
