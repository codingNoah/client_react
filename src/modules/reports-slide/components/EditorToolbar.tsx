import { useState } from 'react';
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
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RotateCw,
  Settings,
  Palette,
  Layers,
  Move,
  Crop,
  Filter,
  Sparkles,
  Printer,
  PaintRoller,
  List,
  ListOrdered,
  Strikethrough,
  Highlighter,
  Search,
  Plus,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';
import { useReportsStore } from '../hooks/useReportsStore';
import type { ElementType, SlideElement, Slide } from '../types/slideTypes';
import TextInputIcon  from "@/assets/reports_slide_icons/text.svg?react"
import ShapeIcon from "@/assets/reports_slide_icons/shapes.svg?react"
import { ImagePlus } from 'lucide-react'; 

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
  onAddSlide: (slide: Slide) => void; // Add this prop for creating new slides
  selectedSlide?: Slide;
  onUpdateSlide?: (id: string, updates: Partial<Slide>) => void;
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
  onAddSlide,
  selectedSlide,
  onUpdateSlide,
}: EditorToolbarProps) {
  const { theme } = useTheme();
  const [shapesOpen, setShapesOpen] = useState(false);
  const { undo, redo, history, copyToClipboard, clearClipboard, deleteElement, bringForwardSelected, sendBackwardSelected, bringToFrontSelected, sendToBackSelected } = useReportsStore();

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
        const currentWeight = element.style.fontWeight;
        const newWeight = currentWeight === 'bold' ? 'normal' : 'bold';
        const updatePayload = {
          style: { ...element.style, fontWeight: newWeight }
        };
        onElementUpdate(element.id, updatePayload);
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

  // Font family handler
  const handleFontFamilyChange = (newFontFamily: string) => {
    if (isTextSelected && selectedElements.length === 1) {
      const element = selectedElements[0];
      if (element.type === 'text' && 'style' in element) {
        onElementUpdate(element.id, {
          style: { ...element.style, fontFamily: newFontFamily }
        });
      }
    }
  };

  // Font size handler
  const handleFontSizeChange = (newFontSize: string) => {
    if (isTextSelected && selectedElements.length === 1) {
      const element = selectedElements[0];
      if (element.type === 'text' && 'style' in element) {
        onElementUpdate(element.id, {
          style: { ...element.style, fontSize: parseInt(newFontSize) }
        });
      }
    }
  };

  // Text color handler
  const handleTextColorChange = (newColor: string) => {
    if (isTextSelected && selectedElements.length === 1) {
      const element = selectedElements[0];
      if (element.type === 'text' && 'style' in element) {
        onElementUpdate(element.id, {
          style: { ...element.style, color: newColor }
        });
      }
    }
  };

  // Function to normalize rotation to 0-360 range
  const normalizeRotation = (rotation: number): number => {
    let normalized = rotation % 360;
    if (normalized < 0) {
      normalized += 360;
    }
    return normalized;
  };

  // Image rotation functions
  const handleImageRotate = (degrees: number) => {
    if (isImageSelected && selectedElements.length === 1) {
      const element = selectedElements[0];
      if (element.type === 'image') {
        const currentRotation = element.rotation || 0;
        const newRotation = normalizeRotation(currentRotation + degrees);
        onElementUpdate(element.id, {
          rotation: newRotation
        });
      }
    }
  };

  const handleImageRotateTo = (degrees: number) => {
    if (isImageSelected && selectedElements.length === 1) {
      const element = selectedElements[0];
      if (element.type === 'image') {
        const normalizedRotation = normalizeRotation(degrees);
        onElementUpdate(element.id, {
          rotation: normalizedRotation
        });
      }
    }
  };

  // Function to create and add a new slide
  const handleAddSlide = () => {
    const newSlide: Slide = {
      id: `slide-${Date.now()}`,
      title: `Slide ${currentSlideIndex + 2}`,
      elements: [],
      background: {
        type: 'color',
        value: '#ffffff',
      },
      size: {
        width: 1920,
        height: 1080,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onAddSlide(newSlide);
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
        const textWidth = slideWidth * 0.9;
        const textHeight = Math.max(100, textWidth * 0.15);
        const textX = (slideWidth - textWidth) / 2;
        const textY = (slideHeight - textHeight) / 2;
        return {
          ...baseElement,
          type: 'text',
          content: '',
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
          // Read natural size first to keep aspect ratio
          const probe = new window.Image();
          probe.onload = () => {
            const nw = probe.naturalWidth || probe.width || 1;
            const nh = probe.naturalHeight || probe.height || 1;
            const aspect = nw / Math.max(1, nh);
            const desiredWidth = Math.max(180, Math.min(slideWidth * 0.45, nw));
            const desiredHeight = Math.max(120, Math.round(desiredWidth / aspect));
            const imageElement = createDefaultElement('image') as any;
            imageElement.src = imageSrc;
            imageElement.alt = file.name;
            imageElement.size = { width: desiredWidth, height: desiredHeight };
            // Center it reasonably
            imageElement.position = {
              x: Math.max(0, Math.min(slideWidth - desiredWidth, (slideWidth - desiredWidth) / 2)),
              y: Math.max(0, Math.min(slideHeight - desiredHeight, (slideHeight - desiredHeight) / 2)),
            };
            onAddElement(imageElement);
          };
          probe.src = imageSrc;
        };
        reader.readAsDataURL(file);
      }
      document.body.removeChild(input);
    };
    document.body.appendChild(input);
    input.click();
  };

  // Slide background color handler
  const handleBackgroundColorChange = (newColor: string) => {
    if (!selectedSlide || !onUpdateSlide) return;
    onUpdateSlide(selectedSlide.id, {
      background: {
        type: 'color',
        value: newColor,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  // Add shapes by type
  const handleAddShape = (shape: 'rectangle' | 'circle' | 'triangle' | 'line') => {
    if (shape === 'line') {
      const lineElement: SlideElement = {
        id: `element-${Date.now()}`,
        type: 'line',
        position: { x: slideWidth * 0.25, y: slideHeight * 0.5 },
        size: { width: 200, height: 4 },
        rotation: 0,
        zIndex: 1,
        locked: false,
        visible: true,
        points: [0, 0, 200, 0],
        style: {
          fill: 'transparent',
          stroke: '#111827',
          strokeWidth: 4,
          opacity: 1,
          shadowColor: 'transparent',
          shadowBlur: 0,
          shadowOffsetX: 0,
          shadowOffsetY: 0,
        },
        lineCap: 'round',
        lineJoin: 'round',
      } as any;
      onAddElement(lineElement);
      return;
    }
    const shapeElement: SlideElement = {
      id: `element-${Date.now()}`,
      type: 'shape',
      shapeType: shape,
      position: { x: slideWidth * 0.3, y: slideHeight * 0.3 },
      size: { width: 200, height: 200 },
      rotation: 0,
      zIndex: 1,
      locked: false,
      visible: true,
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
    } as any;
    onAddElement(shapeElement);
  };

  return (
    <div className={cn(
      "flex h-16 items-center justify-start  bg-card gap-2"
    )}>
      
      <div className="flex items-center gap-1">
        <div className="flex items-center gap-2 bg-background rounded-[0.5rem] border border-border  w-70 justify-between">
          <div className="pl-2 flex items-center gap-1 bg-white rounded-[0.5rem] rounded-tr-[0.7rem] rounded-tl-[0.7rem]">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search"
              className="h-8 px-2 rounded bg-white outline-none text-sm w-32"
              // onChange={handleSearchChange} 
            />
          </div>
          <Button
            variant="default"
            size="sm"
            className="h-8 px-3 gap-2 rounded-[0.3rem]"
            onClick={handleAddSlide} 
            title="Add New Slide"
          >
            New Slide <Plus className="h-4 w-4" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-6" />

        <div className="flex items-center gap-1 bg-background rounded-[0.5rem] border border-border px-2">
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
            <SelectTrigger className="w-14 !h-6 text-[0.75rem] !py-o !px-1 !gap-0 ">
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
      </div>

      {/* Add Elements Section - Always Visible */}
      {/* <div className="flex items-center gap-1">
        <Button
          variant={isTextInsertionMode ? "default" : "ghost"}
          size="sm"
          onClick={() => {
            onTextInsertionModeChange(!isTextInsertionMode);
          }}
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

       
        <Separator orientation="vertical" className="h-6" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 px-3">
              <Square className="mr-2 h-4 w-4" /> Shapes
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onClick={() => handleAddShape('rectangle')} className="cursor-pointer">
              <Square className="mr-2 h-4 w-4" /> Rectangle
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAddShape('circle')} className="cursor-pointer">
              <Circle className="mr-2 h-4 w-4" /> Circle
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAddShape('triangle')} className="cursor-pointer">
              <Triangle className="mr-2 h-4 w-4" /> Triangle
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAddShape('line')} className="cursor-pointer">
              <Minus className="mr-2 h-4 w-4" /> Line
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="h-6" />

        <Button
          variant="ghost"
          size="sm"
          onClick={handleAddSlide}
          className="h-8 px-3"
          title="Add New Slide"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Slide
        </Button>
      </div> */}

      {/* Insert Elements Section - Only Visible When No Text/Image is Selected */}
      {!isTextSelected && !isImageSelected && (
        <div className="flex items-center bg-background rounded-[0.5rem] border border-border px-2">
          <Button
            variant={isTextInsertionMode ? "default" : "ghost"}
            size="sm"
            onClick={() => {
              onTextInsertionModeChange(!isTextInsertionMode);
            }}
            className="h-8 px-3"
          >
            <TextInputIcon className="mr-2 h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleAddImage()}
            className="h-8 px-3"
          >
            <ImagePlus className="mr-2 h-4 w-4" />
          </Button>

          {/* Shapes */}
          <DropdownMenu open={shapesOpen} onOpenChange={setShapesOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="!h-6 px-3 !gap-0 border border-border">
                <ShapeIcon className="mr-2 h-4 w-4" />
                <ChevronDown className={cn("ml-1 h-3 w-3 transition-transform", shapesOpen ? "rotate-180" : "rotate-0")} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={() => handleAddShape('rectangle')} className="cursor-pointer">
                <Square className="mr-2 h-4 w-4" /> Rectangle
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAddShape('circle')} className="cursor-pointer">
                <Circle className="mr-2 h-4 w-4" /> Circle
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAddShape('triangle')} className="cursor-pointer">
                <Triangle className="mr-2 h-4 w-4" /> Triangle
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAddShape('line')} className="cursor-pointer">
                <Minus className="mr-2 h-4 w-4" /> Line
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {/* Slide Background Section - Always Visible */}
      <div className="flex items-center gap-2">
        <Separator orientation="vertical" className="h-6" />
        <span className="text-xs text-gray-600 font-medium">Background:</span>
        <input
          type="color"
          value={
            selectedSlide && selectedSlide.background?.type === 'color'
              ? selectedSlide.background.value
              : '#ffffff'
          }
          onChange={(e) => handleBackgroundColorChange(e.target.value)}
          className="w-8 h-6 border border-gray-300 rounded cursor-pointer"
          title="Slide Background Color"
        />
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

          <Select 
            value={isTextSelected && selectedElements[0]?.type === 'text' && 'style' in selectedElements[0] ? selectedElements[0].style.fontFamily : 'Arial'}
            onValueChange={handleFontFamilyChange}
          >
            <SelectTrigger className="w-32 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Arial">Arial</SelectItem>
              <SelectItem value="Times New Roman">Times New Roman</SelectItem>
              <SelectItem value="Helvetica">Helvetica</SelectItem>
              <SelectItem value="Georgia">Georgia</SelectItem>
              <SelectItem value="Verdana">Verdana</SelectItem>
              <SelectItem value="Courier New">Courier New</SelectItem>
              <SelectItem value="Impact">Impact</SelectItem>
              <SelectItem value="Comic Sans MS">Comic Sans MS</SelectItem>
              <SelectItem value="Trebuchet MS">Trebuchet MS</SelectItem>
              <SelectItem value="Lucida Console">Lucida Console</SelectItem>
              <SelectItem value="Tahoma">Tahoma</SelectItem>
              <SelectItem value="Segoe UI">Segoe UI</SelectItem>
              <SelectItem value="Open Sans">Open Sans</SelectItem>
              <SelectItem value="Roboto">Roboto</SelectItem>
              <SelectItem value="Lato">Lato</SelectItem>
              <SelectItem value="Montserrat">Montserrat</SelectItem>
              <SelectItem value="Source Sans Pro">Source Sans Pro</SelectItem>
              <SelectItem value="Raleway">Raleway</SelectItem>
              <SelectItem value="Poppins">Poppins</SelectItem>
              <SelectItem value="Inter">Inter</SelectItem>
            </SelectContent>
          </Select>

          <Select 
            value={isTextSelected && selectedElements[0]?.type === 'text' && 'style' in selectedElements[0] ? selectedElements[0].style.fontSize.toString() : '16'}
            onValueChange={handleFontSizeChange}
          >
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

          {/* Text Color Picker */}
          <div className="flex items-center space-x-1 flex-shrink-0">
            <label className="text-xs text-gray-600 font-medium">Color:</label>
            <div className="relative">
              <input
                type="color"
                value={isTextSelected && selectedElements[0]?.type === 'text' && 'style' in selectedElements[0] ? selectedElements[0].style.color : '#000000'}
                onChange={(e) => handleTextColorChange(e.target.value)}
                className="w-8 h-6 border border-gray-300 rounded cursor-pointer"
                title="Text Color"
              />
            </div>
          </div>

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

          <Separator orientation="vertical" className="h-6" />

          {/* Rotation Controls */}
          <div className="flex items-center gap-1">
            <span className="text-xs text-gray-600 font-medium px-2">Rotate:</span>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 w-8 p-0"
              onClick={() => handleImageRotate(-90)}
              title="Rotate Left 90°"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 w-8 p-0"
              onClick={() => handleImageRotate(90)}
              title="Rotate Right 90°"
            >
              <RotateCw className="h-4 w-4" />
            </Button>
          </div>

          <Separator orientation="vertical" className="h-6" />

          {/* Major Angle Rotation Dropdown */}
          <div className="flex items-center gap-1">
            <span className="text-xs text-gray-600 font-medium px-2">Angle:</span>
            <Select
              value={isImageSelected && selectedElements[0]?.type === 'image' ? String(selectedElements[0].rotation || 0) : "0"}
              onValueChange={(value) => handleImageRotateTo(parseInt(value))}
            >
              <SelectTrigger className="h-8 w-20">
                <SelectValue>
                  {isImageSelected && selectedElements[0]?.type === 'image' 
                    ? `${Math.round(selectedElements[0].rotation || 0)}°` 
                    : "0°"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">0°</SelectItem>
                <SelectItem value="45">45°</SelectItem>
                <SelectItem value="90">90°</SelectItem>
                <SelectItem value="180">180°</SelectItem>
                <SelectItem value="270">270°</SelectItem>
                <SelectItem value="360">360°</SelectItem>
              </SelectContent>
            </Select>
          </div>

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
          <Separator orientation="vertical" className="h-6" />
          {/* Arrange dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 px-3">
                <Layers className="mr-2 h-4 w-4" /> Arrange
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={bringToFrontSelected} className="cursor-pointer">Bring to front</DropdownMenuItem>
              <DropdownMenuItem onClick={bringForwardSelected} className="cursor-pointer">Bring forward</DropdownMenuItem>
              <DropdownMenuItem onClick={sendBackwardSelected} className="cursor-pointer">Send backward</DropdownMenuItem>
              <DropdownMenuItem onClick={sendToBackSelected} className="cursor-pointer">Send to back</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
} 