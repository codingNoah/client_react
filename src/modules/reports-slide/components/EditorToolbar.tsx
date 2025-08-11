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
  selectedElements: SlideElement[]; // Add this to get actual element data
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onAddElement: (element: SlideElement) => void;
  onElementUpdate: (elementId: string, updates: Partial<SlideElement>) => void; // Add this prop
  currentSlideIndex: number;
  onTextInsertionModeChange: (isActive: boolean) => void;
  isTextInsertionMode: boolean;
  slideWidth: number;
  slideHeight: number;
}

export function EditorToolbar({
  selectedElementIds,
  selectedElements,
  zoom,
  onZoomChange,
  onAddElement,
  onElementUpdate,
  currentSlideIndex,
  onTextInsertionModeChange,
  isTextInsertionMode,
  slideWidth,
  slideHeight,
}: EditorToolbarProps) {
  const { theme } = useTheme();
  const { undo, redo, history, copyToClipboard, clearClipboard, deleteElement } = useReportsStore();
  const [fontSize, setFontSize] = useState('16');

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  // Determine what type of element is selected
  const selectedElementType = selectedElements.length === 1 ? selectedElements[0].type : null;
  const isTextSelected = selectedElementType === 'text';
  const isImageSelected = selectedElementType === 'image';
  const isShapeSelected = selectedElementType === 'shape';
  const hasSelection = selectedElements.length > 0;

  // Text decoration handlers
  const handleBold = () => {
    if (isTextSelected && selectedElements.length === 1) {
      const element = selectedElements[0];
      if (element.type === 'text' && 'style' in element) {
        const newWeight = element.style.fontWeight === 'bold' ? 'normal' : 'bold';
        onElementUpdate(element.id, {
          style: { ...element.style, fontWeight: newWeight }
        });
      }
    }
  };

  const handleItalic = () => {
    if (isTextSelected && selectedElements.length === 1) {
      const element = selectedElements[0];
      if (element.type === 'text' && 'style' in element) {
        const newStyle = element.style.fontStyle === 'italic' ? 'normal' : 'italic';
        onElementUpdate(element.id, {
          style: { ...element.style, fontStyle: newStyle }
        });
      }
    }
  };

  const handleUnderline = () => {
    if (isTextSelected && selectedElements.length === 1) {
      const element = selectedElements[0];
      if (element.type === 'text' && 'style' in element) {
        const newDecoration = element.style.textDecoration === 'underline' ? 'none' : 'underline';
        onElementUpdate(element.id, {
          style: { ...element.style, textDecoration: newDecoration }
        });
      }
    }
  };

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
        // Calculate text element size to take 90% of slide width
        const textWidth = slideWidth * 0.9;
        const textHeight = Math.max(100, textWidth * 0.15); // Maintain aspect ratio for height
        
        // Center the text element on the slide
        const textX = (slideWidth - textWidth) / 2;
        const textY = (slideHeight - textHeight) / 2;
        
        return {
          ...baseElement,
          type: 'text',
          content: '', // Start with empty content
          position: { x: textX, y: textY },
          size: { width: textWidth, height: textHeight },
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
          // Better default positioning and sizing for images
          position: { x: 200, y: 150 },
          size: { width: 300, height: 200 },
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

  const handleAddImage = () => {
    // Create a file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const imageSrc = event.target?.result as string;
          
          // Create image element with the selected image
          const imageElement = createDefaultElement('image') as any;
          imageElement.src = imageSrc;
          imageElement.alt = file.name;
          
          // Add the image element to the slide
          onAddElement(imageElement);
        };
        reader.readAsDataURL(file);
      }
      
      // Clean up
      document.body.removeChild(input);
    };
    
    document.body.appendChild(input);
    input.click();
  };

  return (
    <div className={cn(
      "flex h-12 items-center justify-start border-b bg-background px-4 gap-4",
      theme === 'dark' ? 'border-border' : 'border-gray-200'
    )}>
      {/* Basic Tools Section - Always Visible */}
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
          <SelectTrigger className="w-20 h-8 text-xs">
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

      {/* Add Elements Section - Always Visible */}
      <div className="flex items-center gap-1">
        <Button
          variant={isTextInsertionMode ? "default" : "ghost"}
          size="sm"
          onClick={() => onTextInsertionModeChange(!isTextInsertionMode)}
          className="h-8 px-3"
        >
          <Type className="mr-2 h-4 w-4" />
          Text
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleAddImage()}
          className="h-8 px-3"
        >
          <Image className="mr-2 h-4 w-4" />
          Image
        </Button>
      </div>

      {/* Text Formatting Section - Only Visible When Text is Selected */}
      {isTextSelected && (
        <div className="flex items-center gap-1">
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

          <Button 
            variant={isTextSelected && selectedElements[0]?.type === 'text' && 'style' in selectedElements[0] && selectedElements[0].style.fontWeight === 'bold' ? "default" : "ghost"} 
            size="sm" 
            className="h-8 w-8 p-0"
            onClick={handleBold}
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button 
            variant={isTextSelected && selectedElements[0]?.type === 'text' && 'style' in selectedElements[0] && selectedElements[0].style.fontStyle === 'italic' ? "default" : "ghost"} 
            size="sm" 
            className="h-8 w-8 p-0"
            onClick={handleItalic}
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button 
            variant={isTextSelected && selectedElements[0]?.type === 'text' && 'style' in selectedElements[0] && selectedElements[0].style.textDecoration === 'underline' ? "default" : "ghost"} 
            size="sm" 
            className="h-8 w-8 p-0"
            onClick={handleUnderline}
          >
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
        </div>
      )}

      {/* Image Editing Section - Only Visible When Image is Selected */}
      {isImageSelected && (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Crop className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Filter className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Sparkles className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <RotateCw className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-6" />

          <Button variant="ghost" size="sm" className="h-8 px-3">
            <Palette className="mr-2 h-4 w-4" />
            Adjust
          </Button>
          <Button variant="ghost" size="sm" className="h-8 px-3">
            <Layers className="mr-2 h-4 w-4" />
            Effects
          </Button>
        </div>
      )}

      {/* Shape Editing Section - Only Visible When Shape is Selected */}
      {isShapeSelected && (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Palette className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Move className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <RotateCw className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-6" />

          <Button variant="ghost" size="sm" className="h-8 px-3">
            <Settings className="mr-2 h-4 w-4" />
            Properties
          </Button>
        </div>
      )}

      {/* General Format Options - Only Visible When Something is Selected */}
      {hasSelection && (
        <div className="flex items-center gap-1">
          <Separator orientation="vertical" className="h-6" />
          <Button variant="ghost" size="sm" className="h-8 px-3">
            Format Options
          </Button>
          <Button variant="ghost" size="sm" className="h-8 px-3">
            Animate
          </Button>
        </div>
      )}
    </div>
  );
} 