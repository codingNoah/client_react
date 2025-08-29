import React from 'react';
import { cn } from '@/lib/utils';

interface OffersManagementLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export default function OffersManagementLayout({ 
  children, 
  className 
}: OffersManagementLayoutProps) {
  return (
    <div className={cn('min-h-screen bg-black', className)}>
      <div className="container mx-auto">
        {children}
      </div>
    </div>
  );
}
