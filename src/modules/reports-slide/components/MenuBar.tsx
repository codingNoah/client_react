import React from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';

export function MenuBar() {
  const { theme } = useTheme();

  const menuItems = [
    'File',
    'Edit', 
    'View',
    'Insert',
    'Format',
    'Slide',
    'Arrange',
    'Tools',
    'Extensions',
    'Help'
  ];

  return (
    <div className={cn(
      "flex h-8 items-center border-b bg-background px-4 text-sm",
      theme === 'dark' ? 'border-border' : 'border-gray-200'
    )}>
      {menuItems.map((item) => (
        <DropdownMenu key={item}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs font-normal hover:bg-accent"
            >
              {item}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem className="text-xs">
              {item} Option 1
            </DropdownMenuItem>
            <DropdownMenuItem className="text-xs">
              {item} Option 2
            </DropdownMenuItem>
            <DropdownMenuItem className="text-xs">
              {item} Option 3
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ))}
    </div>
  );
} 