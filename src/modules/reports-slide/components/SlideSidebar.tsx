import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Plus, 
  Trash2, 
  Copy, 
  MoreVertical,
  Eye,
  Download,
  Share2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';
import type { Slide, SlideElement } from '../types/slideTypes';

interface SlideSidebarProps {
  slides: Slide[];
  selectedSlideIndex: number;
  onSlideSelect: (slideId: string) => void;
  onAddSlide: (slide: Slide) => void;
  onDeleteSlide: (slideId: string) => void;
  onDuplicateSlide?: (slideId: string) => void;
  onExportSlide?: (slideId: string) => void;
}

export function SlideSidebar({
  slides,
  selectedSlideIndex,
  onSlideSelect,
  onAddSlide,
  onDeleteSlide,
  onDuplicateSlide,
  onExportSlide,
}: SlideSidebarProps) {
  const { theme } = useTheme();
  const [isDragging, setIsDragging] = useState(false);

  const handleAddSlide = () => {
    const newSlide: Slide = {
      id: `slide-${Date.now()}`,
      title: `Slide ${slides.length + 1}`,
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

  const handleDuplicateSlide = (slideId: string) => {
    if (onDuplicateSlide) {
      onDuplicateSlide(slideId);
    }
  };

  const handleDeleteSlide = (slideId: string) => {
    if (slides.length > 1) {
      onDeleteSlide(slideId);
    }
  };

  return (
    <div className={cn(
      "flex w-80 flex-col border-r bg-sidebar h-full min-h-0",
      theme === 'dark' ? 'border-border' : 'border-gray-200'
    )}>

      <ScrollArea className="flex-1 min-h-0">
        <div className="p-3 space-y-3">
          {slides.map((slide, index) => (
            <SlideThumbnail
              key={slide.id}
              slide={slide}
              index={index}
              isSelected={index === selectedSlideIndex}
              isFirst={index === 0}
              isLast={index === slides.length - 1}
              onSelect={() => onSlideSelect(slide.id)}
              onDelete={() => handleDeleteSlide(slide.id)}
              onDuplicate={() => handleDuplicateSlide(slide.id)}
              onExport={() => onExportSlide?.(slide.id)}
              canDelete={slides.length > 1}
            />
          ))}
        </div>
      </ScrollArea>

      <div className="border-t p-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{slides.length} slide{slides.length !== 1 ? 's' : ''}</span>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              title="Preview"
            >
              <Eye className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              title="Export"
            >
              <Download className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              title="Share"
            >
              <Share2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Component to render a preview of the actual slide content
function SlidePreview({ slide }: { slide: Slide }) {
  const { theme } = useTheme();
  
  // Calculate scale to fit the entire slide within the preview area
  // This ensures all content is visible, not just the top-left portion
  const previewWidth = 128; // Thumbnail width
  const previewHeight = 72; // Thumbnail height (16:9 aspect ratio)
  
  // Calculate scale to fit the entire slide within the preview
  const scaleX = previewWidth / slide.size.width;  // 128 / 1920 = 0.067
  const scaleY = previewHeight / slide.size.height; // 72 / 1080 = 0.067
  const scale = Math.min(scaleX, scaleY); // Use the smaller scale to fit entirely
  
  return (
    <div className="w-full h-full relative overflow-hidden bg-white">
      {/* Background */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundColor: slide.background.type === 'color' ? slide.background.value : '#ffffff'
        }}
      />
      
      {/* Render slide elements at their scaled positions and sizes */}
      {slide.elements.map((element) => (
        <SlideElementPreview 
          key={element.id} 
          element={element} 
          scale={scale}
        />
      ))}
    </div>
  );
}

// Component to render individual slide elements in preview
function SlideElementPreview({ element, scale }: { element: SlideElement, scale: number }) {
  const { theme } = useTheme();
  
  // With the simple scaling approach, elements keep their original positions and sizes
  // The entire slide is scaled down, so we don't need to recalculate positions
  const elementStyle = {
    position: 'absolute' as const,
    left: `${element.position.x * scale}px`,
    top: `${element.position.y * scale}px`,
    width: `${element.size.width * scale}px`,
    height: `${element.size.height * scale}px`,
    transform: `rotate(${element.rotation}deg)`,
    transformOrigin: 'center center',
  };

  switch (element.type) {
    case 'text':
      return (
        <div
          className="flex items-center justify-center text-sm font-medium text-gray-800 bg-blue-100 border border-blue-200 rounded p-1 overflow-hidden"
          style={elementStyle}
        >
          {element.content ? (
            <span className="truncate max-w-full leading-tight">
              {element.content.length > 25 ? element.content.substring(0, 25) + '...' : element.content}
            </span>
          ) : (
            <span className="text-gray-500">Text</span>
          )}
        </div>
      );
      
    case 'image':
      return (
        <div
          className="bg-gray-200 border border-gray-300 rounded flex items-center justify-center"
          style={elementStyle}
        >
          <div className="text-lg">🖼️</div>
        </div>
      );
      
    case 'shape':
      return (
        <div
          className="bg-blue-200 border border-blue-300 rounded"
          style={elementStyle}
        />
      );
      
    default:
      return null;
  }
}

interface SlideThumbnailProps {
  slide: Slide;
  index: number;
  isSelected: boolean;
  isFirst: boolean;
  isLast: boolean;
  canDelete: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onExport: () => void;
}

function SlideThumbnail({
  slide,
  index,
  isSelected,
  isFirst,
  isLast,
  canDelete,
  onSelect,
  onDelete,
  onDuplicate,
  onExport,
}: SlideThumbnailProps) {
  const { theme } = useTheme();

  return (
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground mt-1">
        {index + 1}
      </div>

      <div
        className={cn(
          "group relative cursor-pointer rounded-lg border-2 transition-all hover:shadow-md flex-1",
          isSelected
            ? "border-primary bg-primary/5"
            : "border-transparent hover:border-border"
        )}
        onClick={onSelect}
      >
        <div className="relative aspect-[16/9] w-full h-32 overflow-hidden rounded-md bg-white">
          {slide.thumbnail ? (
            <img
              src={slide.thumbnail}
              alt={`Slide ${index + 1}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <SlidePreview slide={slide} />
          )}

          <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />
        </div>

        <div className="absolute -top-1 -right-1 z-10 opacity-0 transition-opacity group-hover:opacity-100">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="secondary"
                size="sm"
                className="h-6 w-6 p-0 shadow-sm"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreVertical className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={onDuplicate}>
                <Copy className="mr-2 h-4 w-4" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onExport}>
                <Download className="mr-2 h-4 w-4" />
                Export
              </DropdownMenuItem>
              <Separator />
              {canDelete && (
                <DropdownMenuItem
                  onClick={onDelete}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        
      </div>
    </div>
  );
} 