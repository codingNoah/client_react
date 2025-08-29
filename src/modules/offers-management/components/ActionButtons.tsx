import React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ActionButtonsProps {
  onAccept?: () => void;
  onCounter?: () => void;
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
  onCounter,
  onDecline,
  disabled = false,
  size = 'md',
  layout = 'horizontal',
  className
}: ActionButtonsProps) {
  const config = sizeConfig[size];

  return (
    <div className={cn(
      'flex',
      layout === 'horizontal' ? 'flex-row' : 'flex-col',
      config.gap,
      className
    )}>
      {onAccept && (
        <Button
          size="sm"
          onClick={onAccept}
          disabled={disabled}
          variant="outline"
          className={cn(
            'border-[#3FA23F] text-[#3FA23F] hover:bg-[#3FA23F]/10 dark:hover:bg-[#3FA23F]/20 font-["Poppins"] font-semibold text-sm leading-[22px] w-[86.67px] h-[34px] px-4 py-1.5 rounded flex-1 sm:flex-none',
            config.button
          )}
        >
          Accept
        </Button>
      )}
      
      {onCounter && (
        <Button
          size="sm"
          onClick={onCounter}
          disabled={disabled}
          variant="outline"
          className={cn(
            'border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 flex-1 sm:flex-none',
            config.button
          )}
        >
          Counter
        </Button>
      )}
      
      {onDecline && (
        <Button
          size="sm"
          onClick={onDecline}
          disabled={disabled}
          variant="outline"
          className={cn(
            'border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex-1 sm:flex-none',
            config.button
          )}
        >
          Decline
        </Button>
      )}
    </div>
  );
}
