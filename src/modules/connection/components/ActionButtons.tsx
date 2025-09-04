import React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ActionButtonsProps {
  onAccept?: () => void;
  onDecline?: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  layout?: 'horizontal' | 'vertical';
  className?: string;
}

const sizeConfig = {
  sm: {
    button: 'h-7 px-3 text-xs',
    gap: 'gap-1'
  },
  md: {
    button: 'h-8 px-4 text-sm',
    gap: 'gap-2'
  },
  lg: {
    button: 'h-10 px-6 text-base',
    gap: 'gap-3'
  }
};

export default function ActionButtons({
  onAccept,
  onDecline,
  disabled = false,
  size = 'md',
  layout = 'horizontal',
  className
}: ActionButtonsProps) {
  const config = sizeConfig[size];

  return (
    <div className={cn(
      'flex flex-1 gap-2',
      layout === 'horizontal' ? 'flex-row' : 'flex-col',
      className
    )}>
      {onAccept && (
        <Button
          onClick={onAccept}
          disabled={disabled}
          variant="outline"
          className="border-[#3FA23F] text-[#3FA23F] hover:bg-[#3FA23F]/10 dark:hover:bg-[#3FA23F]/20 font-['Poppins'] font-semibold text-sm leading-[22px] !w-[114.5px] sm:!w-[114.5px] !h-[34px] !px-4 !py-1.5 !rounded-[4px] !border-2 flex-1"
        >
          Accept
        </Button>
      )}
      
      {onDecline && (
        <Button
          onClick={onDecline}
          disabled={disabled}
          variant="outline"
          className="border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 !w-[114.5px] sm:!w-[114.5px] !h-[34px] !px-4 !py-1.5 !rounded-[4px] !border-2 flex-1"
        >
          Decline
        </Button>
      )}
    </div>
  );
}
