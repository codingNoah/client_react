import React from 'react';
import { cn } from '@/lib/utils';
import type { OffersSummary as OffersSummaryType } from '../types';

interface OffersSummaryProps {
  summary: OffersSummaryType;
  size?: 'sm' | 'md' | 'lg';
  layout?: 'horizontal' | 'vertical';
  className?: string;
}

const sizeConfig = {
  sm: {
    container: 'gap-1',
    badge: 'text-xs px-2 py-0.5'
  },
  md: {
    container: 'gap-2',
    badge: 'text-xs px-2.5 py-1'
  },
  lg: {
    container: 'gap-3',
    badge: 'text-sm px-3 py-1.5'
  }
};

export default function OffersSummary({ 
  summary, 
  size = 'md',
  layout = 'horizontal',
  className 
}: OffersSummaryProps) {
  const config = sizeConfig[size];
  
  const summaryItems = [
    { status: 'pending' as const, count: summary.pending, color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
    { status: 'countered' as const, count: summary.countered, color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
    { status: 'declined' as const, count: summary.declined, color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
    { status: 'accepted' as const, count: summary.accepted, color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' }
  ].filter(item => item.count > 0);

  if (summaryItems.length === 0) {
    return null;
  }

  return (
    <div className={cn(
      'flex',
      layout === 'horizontal' ? 'flex-row items-center' : 'flex-col items-start',
      config.container,
      className
    )}>
      {summaryItems.map((item) => (
        <div key={item.status} className="flex items-center gap-1">
          <span className={cn(
            'font-medium rounded-lg border',
            config.badge,
            item.color
          )}>
            {item.count} {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </span>
        </div>
      ))}
    </div>
  );
}
