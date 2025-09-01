import React from 'react';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: 'pending' | 'accepted' | 'declined' | 'completed' | 'published' | 'draft';
  variant?: 'default' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const statusConfig = {
  pending: {
    label: 'Pending',
    colors: 'bg-[#0000FF1A] text-[#098AC0] font-["Poppins"] font-normal text-[14px] leading-5'
  },
  accepted: {
    label: 'Accepted',
    colors: 'bg-[#22973F] text-white font-["Poppins"] font-normal text-[14px] leading-5'
  },
  declined: {
    label: 'Declined',
    colors: 'bg-[#E500001A] text-[#EB5959] font-["Poppins"] font-normal text-[14px] leading-5'
  },
  completed: {
    label: 'Completed',
    colors: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
  },
  published: {
    label: 'Published',
    colors: 'bg-[#E5F1FB] text-[#272833] border-[#E5F1FB] font-["Inter"] font-normal text-[10px] leading-4'
  },
  draft: {
    label: 'Draft',
    colors: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-gray-200 dark:border-gray-800'
  }
};

const sizeConfig = {
  sm: {
    container: 'w-[63px] h-[20px] px-2 py-0.5 text-xs',
    badge: 'text-xs px-2 py-0.5',
    pending: 'w-[97px] h-[24px] px-[14px] py-0.5 text-xs',
    declined: 'w-[97px] h-[24px] px-4 py-1.5 text-xs'
  },
  md: {
    container: 'w-[63px] h-[20px] px-2 py-0.5 text-sm',
    badge: 'text-xs px-2.5 py-1',
    pending: 'w-[97px] h-[24px] px-[14px] py-0.5 text-sm',
    declined: 'w-[97px] h-[24px] px-4 py-1.5 text-sm'
  },
  lg: {
    container: 'w-[63px] h-[20px] px-2 py-0.5 text-base',
    badge: 'text-sm px-3 py-1.5',
    pending: 'w-[97px] h-[24px] px-[14px] py-0.5 text-base',
    declined: 'w-[97px] h-[24px] px-4 py-1.5 text-base'
  }
};

export default function StatusBadge({ 
  status, 
  variant = 'default', 
  size = 'md',
  className 
}: StatusBadgeProps) {
  const config = statusConfig[status];
  const sizeClasses = sizeConfig[size];
  
  // Use status-specific sizing for pending and declined statuses
  let containerClasses = sizeClasses.container;
  if (status === 'pending') {
    containerClasses = sizeClasses.pending;
  } else if (status === 'declined') {
    containerClasses = sizeClasses.declined;
  }
  
  const baseClasses = 'font-medium rounded border';
  const variantClasses = variant === 'outline' 
    ? 'bg-transparent border-2' 
    : '';

  return (
    <span className={cn(
      baseClasses,
      containerClasses,
      config.colors,
      variantClasses,
      className
    )}>
      {config.label}
    </span>
  );
}

