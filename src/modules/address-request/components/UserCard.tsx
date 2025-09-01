import React from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { User } from '../types';
import ScoutIcon from '@/assets/icons/scout.svg?react';

interface UserCardProps {
  user: User;
  size?: 'sm' | 'md' | 'lg';
  showConnection?: boolean;
  showRole?: boolean;
  className?: string;
}

const sizeConfig = {
  sm: {
    avatar: 'w-14 h-14 rounded-lg',
    text: 'text-xs',
    badge: 'text-xs px-2 py-0.5',
    icon: 'w-3 h-3'
  },
  md: {
    avatar: 'w-14 h-14 rounded-lg',
    text: 'text-sm',
    badge: 'text-xs px-2.5 py-1',
    icon: 'w-4 h-4'
  },
  lg: {
    avatar: 'w-14 h-14 rounded-lg',
    text: 'text-base',
    badge: 'text-sm px-3 py-1.5',
    icon: 'w-4 h-4'
  }
};

export default function UserCard({ 
  user, 
  size = 'md',
  showConnection = true,
  showRole = true,
  className 
}: UserCardProps) {
  const config = sizeConfig[size];
  
  const getConnectionColor = (degree: string) => {
    switch (degree) {
      case '1st': return ' ';
      case '2nd': return '';
      case '3rd': return '';
      default: return '';
    }
  };

  return (
    <div className={cn('flex items-center gap-3', className)}>
      {/* Avatar */}
      <div className={cn(
        'flex-shrink-0 overflow-hidden rounded-lg',
        size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-16 h-16' : 'w-14 h-14'
      )}>
        <img
          src={user.avatar}
          alt={user.name}
          className="w-full h-full object-cover"
        />
      </div>
      
      {/* User Info */}
      <div className="flex-1 min-w-0">
        {/* Top Row - Name and Connection */}
        <div className="flex items-center gap-1 mb-1">
          <span className={cn(
            'font-medium text-foreground dark:text-foreground truncate flex gap-1',
            size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
          )}>
            {user.name}
            <ScoutIcon className="w-4 h-4" />
          </span>
          {showConnection && (
            <Badge 
              variant="secondary" 
              className={cn(
                'text-xs px-2 py-0.5 dark:bg-background',
                size === 'sm' ? 'text-[10px] px-1.5' : size === 'lg' ? 'text-sm px-2.5' : 'text-xs px-2'
              )}
            >
              <span className="text-2xl text-[#6B6B6B]">•</span>
              {user.connectionDegree}
            </Badge>
          )}
        </div>
        
        {/* Bottom Row - Location and Role */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <MapPin className={cn(
              'text-muted-foreground dark:text-muted-foreground text-red-600',
              size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'
            )} />
            <span className={cn(
              'text-muted-foreground dark:text-muted-foreground truncate',
              size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-sm' : 'text-xs'
            )}>
              {user.location}
            </span>
          </div>
          {showRole && (
            <Badge 
              variant="outline" 
              className={cn(
                'bg-[#DFF9E5] text-[#22973F] border-[#3FA23F] font-medium font-["Poppins"] font-normal text-sm leading-5 w-[113px] h-5 px-[14px] py-0.5',
                size === 'sm' ? 'text-[10px] px-1.5 py-0.5 h-4' : size === 'lg' ? 'text-sm px-3 py-1 h-6' : 'text-xs px-2 py-0.5 h-5 border-none',
              )}
            >
              {user.role}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}

