import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Undo,
  Redo,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Type,
  Image,
  Square,
  Circle,
  Triangle,
  Minus,
  BarChart3,
  Table,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RotateCw,
  Copy,
  Scissors,
  Clipboard,
  Trash2,
  Eye,
  Download,
  Share2,
  Settings,
  Palette,
  Layers,
  Lock,
  Unlock,
  EyeOff,
  Move,
  Crop,
  Filter,
  Sparkles,
  Printer,
  PaintRoller,
  MessageSquare,
  Link,
  List,
  ListOrdered,
  IndentIncrease,
  IndentDecrease,
  Strikethrough,
  Subscript,
  Superscript,
  Highlighter,
  Search,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';
import { useReportsStore } from '../hooks/useReportsStore';
import type { ElementType, SlideElement } from '../types/slideTypes';

interface EditorToolbarProps {
  selectedElementIds: string[];
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onAddElement: (element: SlideElement) => void;
  currentSlideIndex: number;
}

export function EditorToolbar({
  selectedElementIds,
  zoom,
  onZoomChange,
  onAddElement,
  currentSlideIndex,
}: EditorToolbarProps) {
  const { theme } = useTheme();
  const { undo, redo, history, copyToClipboard, clearClipboard, deleteElement } = useReportsStore();
  const [fontSize, setFontSize] = useState('16');

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const handleAddElement = (type: ElementType) => {
    const element = createDefaultElement(type);
    onAddElement(element);
  };

  const createDefaultElement = (type: ElementType): SlideElement => {
    const baseElement = {
      id: `element-${Date.now()}`,
      position: { x: 100, y: 100 },
      size: { width: 200, height: 100 },
      rotation: 0,
      zIndex: 1,
      locked: false,
      visible: true,
    };

    switch (type) {
      case 'text':
        return {
          ...baseElement,
          type: 'text',
          content: 'Click to edit text',
          style: {
            fontSize: 16,
            fontFamily: 'Arial',
            fontWeight: 'normal',
            fontStyle: 'normal',
            textDecoration: 'none',
            color: theme === 'dark' ? '#ffffff' : '#000000',
            textAlign: 'left',
            lineHeight: 1.2,
          },
        } as SlideElement;
      case 'image':
        return {
          ...baseElement,
          type: 'image',
          src: '',
          alt: 'Image',
          style: {
            opacity: 1,
            brightness: 1,
            contrast: 1,
            saturation: 1,
            blur: 0,
          },
        } as SlideElement;
      case 'shape':
        return {
          ...baseElement,
          type: 'shape',
          shapeType: 'rectangle',
          style: {
            fill: '#3b82f6',
            stroke: '#1e40af',
            strokeWidth: 2,
            opacity: 1,
            shadowColor: 'rgba(0,0,0,0.1)',
            shadowBlur: 0,
            shadowOffsetX: 0,
            shadowOffsetY: 0,
          },
        } as SlideElement;
      default:
        return baseElement as SlideElement;
    }
  };

  return (
    <div className={cn(
      "flex h-12 items-center justify-start border-b bg-background px-4 gap-4",
      theme === 'dark' ? 'border-border' : 'border-gray-200'
    )}>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
        >
          <Search className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
        >
          <Plus className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-6" />

        <Button
          variant="ghost"
          size="sm"
          onClick={undo}
          disabled={!canUndo}
          className="h-8 w-8 p-0"
        >
          <Undo className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={redo}
          disabled={!canRedo}
          className="h-8 w-8 p-0"
        >
          <Redo className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-6" />

        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
        >
          <Printer className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
        >
          <PaintRoller className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onZoomChange(zoom - 0.1)}
          disabled={zoom <= 0.1}
          className="h-8 w-8 p-0"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onZoomChange(zoom + 0.1)}
          disabled={zoom >= 3}
          className="h-8 w-8 p-0"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>

        <Select value={zoom.toString()} onValueChange={(value) => onZoomChange(Number(value))}>
          <SelectTrigger className="w-16 h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0.25">25%</SelectItem>
            <SelectItem value="0.5">50%</SelectItem>
            <SelectItem value="0.75">75%</SelectItem>
            <SelectItem value="1">100%</SelectItem>
            <SelectItem value="1.25">125%</SelectItem>
            <SelectItem value="1.5">150%</SelectItem>
            <SelectItem value="2">200%</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleAddElement('text')}
          className="h-8 px-3"
        >
          <Type className="mr-2 h-4 w-4" />
          Text
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleAddElement('image')}
          className="h-8 px-3"
        >
          <Image className="mr-2 h-4 w-4" />
          Image
        </Button>
      </div>

      <div className="flex items-center gap-1 ">
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <AlignLeft className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <AlignCenter className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <AlignRight className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <AlignJustify className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-6" />

        <Select value="Arial">
          <SelectTrigger className="w-24 h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Arial">Arial</SelectItem>
            <SelectItem value="Times New Roman">Times New Roman</SelectItem>
            <SelectItem value="Helvetica">Helvetica</SelectItem>
            <SelectItem value="Georgia">Georgia</SelectItem>
          </SelectContent>
        </Select>

        <Select value={fontSize} onValueChange={setFontSize}>
          <SelectTrigger className="w-16 h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72].map((size) => (
              <SelectItem key={size} value={size.toString()}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Separator orientation="vertical" className="h-6" />

        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Bold className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Italic className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Underline className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Strikethrough className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-6" />

        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Type className="h-4 w-4" />
        </Button>

        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Highlighter className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-6" />

        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <List className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <ListOrdered className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-6" />


        <Separator orientation="vertical" className="h-6" />

        <Button variant="ghost" size="sm" className="h-8 px-3">
          Format Options
        </Button>

        <Button variant="ghost" size="sm" className="h-8 px-3">
          Animate
        </Button>
      </div>
    </div>
  );
} 