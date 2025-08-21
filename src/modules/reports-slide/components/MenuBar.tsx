// no explicit React import needed for JSX runtime
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';
import { Image, Square, Triangle, Minus, Type } from 'lucide-react';

interface MenuBarProps {
  onInsertText?: () => void;
  onInsertImage?: () => void;
  onInsertShape?: (shape: 'rectangle' | 'circle' | 'triangle' | 'line') => void;
}

export function MenuBar({ onInsertText, onInsertImage, onInsertShape }: MenuBarProps) {
  const { theme } = useTheme();

  const menuItems = ['File', 'Edit', 'View', 'Insert', 'Format', 'Slide', 'Arrange', 'Tools', 'Extensions', 'Help'];

  return (
    <div className={cn(
      "flex h-8 items-center border-b bg-background px-4 text-sm",
      theme === 'dark' ? 'border-border' : 'border-gray-200'
    )}>
      {menuItems.map((item) => {
        if (item !== 'Insert') {
          return (
            <DropdownMenu key={item}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs font-normal hover:bg-accent">
                  {item}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem className="text-xs">{item} Option 1</DropdownMenuItem>
                <DropdownMenuItem className="text-xs">{item} Option 2</DropdownMenuItem>
                <DropdownMenuItem className="text-xs">{item} Option 3</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        }
        // Insert menu with Text, Image, Shapes
        return (
          <DropdownMenu key={item}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-6 px-2 text-xs font-normal hover:bg-accent">
                {item}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onInsertText?.()}>
                <Type className="mr-2 h-3 w-3" /> Text
              </DropdownMenuItem>
              <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onInsertImage?.()}>
                <Image className="mr-2 h-3 w-3" /> Image
              </DropdownMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <DropdownMenuItem className="text-xs cursor-pointer flex items-center">
                    Shapes
                  </DropdownMenuItem>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-40">
                  <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onInsertShape?.('rectangle')}>
                    <Square className="mr-2 h-3 w-3" /> Rectangle
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onInsertShape?.('triangle')}>
                    <Triangle className="mr-2 h-3 w-3" /> Triangle
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onInsertShape?.('line')}>
                    <Minus className="mr-2 h-3 w-3" /> Line
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onInsertShape?.('circle')}>
                    <Square className="mr-2 h-3 w-3" /> Circle
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      })}
    </div>
  );
} 