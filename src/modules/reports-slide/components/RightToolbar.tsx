import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Palette,
  Type,
  Image as ImageIcon,
  Square,
  Layers,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  RotateCw,
  Copy,
  Trash2,
  Edit3,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';
import type { Slide, SlideElement } from '../types/slideTypes';

interface RightToolbarProps {
  selectedElementIds: string[];
  selectedSlide: Slide | undefined;
  onElementUpdate: (id: string, updates: Partial<SlideElement>) => void;
  onElementDelete?: (id: string) => void;
}

export function RightToolbar({
  selectedElementIds,
  selectedSlide,
  onElementUpdate,
  onElementDelete,
}: RightToolbarProps) {
  const { theme } = useTheme();
  const selectedElement = selectedSlide?.elements.find(el => el.id === selectedElementIds[0]);

  if (!selectedElement) {
    return (
      <div className={cn(
        "flex w-16 flex-col border-l bg-sidebar",
        theme === 'dark' ? 'border-border' : 'border-gray-200'
      )}>
        <div className="flex flex-col items-center gap-2 p-2">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Edit3 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  const handleUpdate = (updates: Partial<SlideElement>) => {
    if (selectedElement) {
      onElementUpdate(selectedElement.id, updates);
    }
  };

  return (
    <div className={cn(
      "flex w-16 flex-col border-l bg-sidebar",
      theme === 'dark' ? 'border-border' : 'border-gray-200'
    )}>
      <div className="flex flex-col items-center gap-2 p-2">
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Edit3 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={() => {
            if (onElementDelete && selectedElement) {
              onElementDelete(selectedElement.id);
            }
          }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Copy className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
} 