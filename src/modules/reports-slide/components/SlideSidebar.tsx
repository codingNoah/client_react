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
import { Loader2 } from "lucide-react"; // loader icon

import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';
import type { Slide, SlideElement, ImageElement } from '../types/slideTypes';
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { SlidePreviewModal } from './SlidePreviewModal';

interface SlideSidebarProps {
  slides: Slide[];
  selectedSlideIndex: number;
  onSlideSelect: (slideId: string) => void;
  onAddSlide: (slide: Slide) => void;
  onDeleteSlide: (slideId: string) => void;
  onDuplicateSlide?: (slideId: string) => void;
  onExportSlide?: (slideId: string) => void;
  slideName:string;
}





export function SlideSidebar({
  slides,
  selectedSlideIndex,
  onSlideSelect,
  onAddSlide,
  onDeleteSlide,
  onDuplicateSlide,
  onExportSlide,
  slideName,
}: SlideSidebarProps) {
  const { theme } = useTheme();
  const [isDragging, setIsDragging] = useState(false);
  const [isExporting, setIsExporting] = useState(false); // loader state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  async function exportAllSlidesToPDF(slides: Slide[]) {
    console.log("Exporting slides", slides[0].id);
    // return;
    setIsExporting(true); // show loader

    if (!slides.length) {
      alert('No slides to export!');
      return;
    }
 
  
    const pdf = new jsPDF("landscape"); 
    
    // Create a hidden container for high-quality rendering
    const exportContainer = document.createElement('div');
    exportContainer.style.position = 'fixed';
    exportContainer.style.top = '-9999px';
    exportContainer.style.left = '-9999px';
    exportContainer.style.width = '1920px';
    exportContainer.style.height = '1080px';
    exportContainer.style.zIndex = '9999';
    exportContainer.style.backgroundColor = 'white';
    document.body.appendChild(exportContainer);
  
    try {
      for (let i = 0; i < slides.length; i++) {
        const slide = slides[i];
        exportContainer.innerHTML = '';
        
        // Create a high-quality slide render
        const slideContainer = document.createElement('div');
        slideContainer.style.width = '1920px';
        slideContainer.style.height = '1080px';
        slideContainer.style.position = 'relative';
        slideContainer.style.backgroundColor = slide.background.type === 'color' 
          ? slide.background.value 
          : '#ffffff';
        
        // Render all elements
        slide.elements.forEach(element => {
          const elementDiv = document.createElement('div');
          elementDiv.style.position = 'absolute';
          elementDiv.style.left = `${element.position.x}px`;
          elementDiv.style.top = `${element.position.y}px`;
          elementDiv.style.width = `${element.size.width}px`;
          elementDiv.style.height = `${element.size.height}px`;
          elementDiv.style.transform = `rotate(${element.rotation}deg)`;
          elementDiv.style.transformOrigin = 'center center';
          
          if (element.type === 'text') {
            elementDiv.style.fontFamily = element.style?.fontFamily || 'Arial';
            elementDiv.style.fontSize = `${element.style?.fontSize || 24}px`;
            elementDiv.style.color = element.style?.color || '#000000';
            elementDiv.style.fontWeight = element.style?.fontWeight || 'normal';
            elementDiv.style.lineHeight = element.style?.lineHeight?.toString() || "1.2";
            elementDiv.style.padding = '10px';
            elementDiv.style.overflow = 'hidden';
            elementDiv.style.whiteSpace = 'pre-wrap';
            elementDiv.style.wordBreak = 'break-word';
            elementDiv.textContent = element.content;
            elementDiv.style.fontStyle = element.style?.fontStyle || 'normal';
            elementDiv.style.textAlign = element.style?.textAlign || 'left';
            elementDiv.style.textDecoration = element.style?.textDecoration || 'none';
          } 
          else if (element.type === 'image') {
            const img = document.createElement('img');
            img.src = (element as ImageElement).src || '';
            img.alt = (element as ImageElement).alt || '';
            img.style.width = '100%';
            img.style.height = '100%';
            img.style.objectFit = 'contain';
            elementDiv.appendChild(img);
          }
          else if (element.type === 'shape') {
            elementDiv.style.backgroundColor = '#dbeafe';
            elementDiv.style.border = '1px solid #bfdbfe';
            elementDiv.style.borderRadius = '4px';
          }
          
          slideContainer.appendChild(elementDiv);
        });
        
        exportContainer.appendChild(slideContainer);
        
        // Wait for images to load
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const canvas = await html2canvas(slideContainer, {
          scale: 2,
          useCORS: true,
          logging: true
        });
        
        const imgData = canvas.toDataURL("image/png");
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      }
      
      pdf.save((slideName || "Untitled") + ".pdf");
    } catch (error) {
      console.error("Export failed:", error);
      alert(`Export failed: ${error.message}`);
    } finally {
      document.body.removeChild(exportContainer);
      setIsExporting(false); // hide loader

    }
  }
    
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
      "flex w-80 flex-col bg-white border-r border-gray-200 h-full min-h-0 shadow-sm",
      theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50 dark:bg-gray-800 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-semibold">S</span>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Slides</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">{slides.length} slide{slides.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 hover:bg-blue-50 dark:hover:bg-blue-900/20"
          onClick={handleAddSlide}
          title="Add new slide"
        >
          <Plus className="h-4 w-4 text-blue-600" />
        </Button>
      </div>

      {/* Slides List */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="p-3 space-y-2">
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

      {/* Footer */}
      <div className="border-t border-gray-200 bg-gray-50 dark:bg-gray-800 dark:border-gray-700 p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>Ready</span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 hover:bg-gray-200 dark:hover:bg-gray-700"
              title="Preview"
              onClick={() => setIsPreviewOpen(true)}
            >
              <Eye className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 hover:bg-gray-200 dark:hover:bg-gray-700"
              title="Export"
              onClick={() => exportAllSlidesToPDF(slides)}
disabled={isExporting}
          >
            {isExporting ? (
              <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
            ) : (
              <Download className="h-3 w-3" />
            )}
          </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 hover:bg-gray-200 dark:hover:bg-gray-700"
              title="Share"
            >
              <Share2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>
      
      {/* Preview Modal */}
      <SlidePreviewModal
        slides={slides}
        initialSlideIndex={selectedSlideIndex}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />
    </div>
  );
}

// Component to render a preview of the actual slide content
function SlidePreview({ slide }: { slide: Slide }) {
  const { theme } = useTheme();
  
  // Calculate scale to fit the entire slide within the preview area
  const previewWidth = 200; // Increased width for better visibility
  const previewHeight = 112; // Increased thumbnail height (16:9 aspect ratio)
  
  // Calculate scale to fit the entire slide within the preview
  const scaleX = previewWidth / slide.size.width;
  const scaleY = previewHeight / slide.size.height;
  // Use a more generous scale to make elements more visible
  // const scale = Math.min(scaleX, scaleY); // Use the smaller scale to fit everything
  const baseScale = Math.min(scaleX, scaleY); 
  const scale = baseScale * 64; 
  
  return (
    <div className="w-full h-full relative overflow-hidden bg-white dark:bg-gray-800"
    style={{
      width: previewWidth,
      height: previewHeight
    }}>
      <div
        className="relative origin-top-left"
        style={{
          width: slide.size.width,
          height: slide.size.height,
          transform: `scale(${baseScale})`,
        }}
      >

      {/* Background */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundColor: slide.background.type === 'color' ? slide.background.value : '#ffffff'
        }}
      />
      
      {/* Grid Pattern for Empty Slides */}
      {slide.elements.length === 0 && (
        <div className="absolute inset-0 opacity-20">
          <div className="w-full h-full" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #e5e7eb 1px, transparent 0)`,
            backgroundSize: '20px 20px' // Larger grid for original scale
          }} />
        </div>
      )}
      
      {/* Render slide elements at their scaled positions and sizes */}
      {slide.elements.map((element) => (
        <SlideElementPreview 
          key={element.id} 
          element={element} 
          scale={scale}
          
        />
      ))}
    </div>
    </div>
  );
}

// Component to render individual slide elements in preview
function SlideElementPreview({ element, scale }: { element: SlideElement, scale: number }) {
  const { theme } = useTheme();
  console.log('element', element);
  console.log('scale', scale);
  const size=element.style?.fontSize 
  const height = -0.015625*size*size + 5.75*size + 33;
  
  const elementStyle = {
    position: 'absolute' as const,
    left: `${element.position.x}px`, // Use original positions
    top: `${element.position.y}px`,
    width: `${element.size.width}px`, // Use original sizes
    height: `${element.size.height}px`,
    transform: `rotate(${element.rotation}deg)`,
    transformOrigin: 'center center',
  };
  console.log('elementStyle', elementStyle);

  switch (element.type) {
    case 'text':
      const originalFontSize = element.style?.fontSize || 16;
      const scaledFontSize = originalFontSize ;
      const minReadableFontSize = 8; // Minimum font size for readability
      const thumbnailFontSize = Math.max(scaledFontSize, minReadableFontSize);
      console.log("elementstylesss",elementStyle)
      console.log('thumbnailFontSize', thumbnailFontSize,originalFontSize,scaledFontSize,element.style?.fontSize);
      return (
        <div
          style={{
            ...elementStyle,
            fontSize: `${thumbnailFontSize}px`,
            fontFamily: element.style?.fontFamily || 'Arial',
            fontWeight: element.style?.fontWeight || 'normal',
            fontStyle: element.style?.fontStyle || 'normal',
            color: element.style?.color || '#000000',
            textAlign: element.style?.textAlign || 'left',
            textDecoration: element.style?.textDecoration || 'none',
            lineHeight: element.style?.lineHeight || 1.2,
            padding: `${Math.max(2, 4 * scale/64)}px`,
            display: 'flex',
            alignItems: element.style?.textAlign === 'center' ? 'center' : 
                      element.style?.textAlign === 'right' ? 'flex-end' : 'flex-start',
            justifyContent: element.style?.textAlign === 'center' ? 'center' : 
                           element.style?.textAlign === 'right' ? 'flex-end' : 'flex-start',
            // wordWrap: 'break-word',
            overflow: 'hidden',
            whiteSpace: 'nowrap'
          }}
        >
           <span style={{ 
            maxWidth: '100%',
            overflow: 'visible',
            display: 'block',
            whiteSpace: 'nowrap' // No line breaks, text stays on one line
          }}>
            {element.content}
          </span>
        </div>
      );
      
      
    case 'image':                                               
    const imageElement = element as ImageElement;
    // Ensure minimum visibility for images
    const minImageSize = 16 * (scale / 64); // Adjust minimum based on actual scale
    const adjustedWidth = Math.max(element.size.width, minImageSize);
    const adjustedHeight = Math.max(element.size.height, minImageSize);
    
    return (
      <div
        className="bg-gray-100 border border-gray-200 rounded overflow-hidden shadow-sm"
        style={{
          ...elementStyle,
          width: `${adjustedWidth}px`,
          height: `${adjustedHeight}px`,
        }}
      >
        {imageElement.src ? (
          <img
            src={imageElement.src}
            alt={imageElement.alt || 'Image'}
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              target.parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center bg-gray-50 text-gray-400 text-lg">📷</div>';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-50">
            <div className="text-lg text-gray-400">📷</div>
          </div>
        )}
      </div>
    );
      
    case 'shape':
      return (
        <div
          className="bg-blue-100 border border-blue-200 rounded-sm shadow-sm"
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
      {/* Slide Number on Left Side */}
      <div className={cn(
        "flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium transition-all",
        isSelected
          ? "bg-blue-600 text-white"
          : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
      )}>
        {index + 1}
      </div>

      {/* Slide Content */}
      <div
        className={cn(
          "group relative cursor-pointer rounded-lg border-2 transition-all duration-200 hover:shadow-lg flex-1 overflow-hidden",
          isSelected
            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md"
            : "border-transparent hover:border-gray-300 dark:hover:border-gray-600"
        )}
        onClick={onSelect}
      >
        {/* Slide Preview */}
        <div className="relative aspect-[16/9] w-full h-32 overflow-hidden rounded-md bg-white dark:bg-gray-800">
          {slide.thumbnail ? (
            <img
              src={slide.thumbnail}
              alt={`Slide ${index + 1}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <SlidePreview slide={slide} />
          )}

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
          
          {/* Selection Indicator */}
          {isSelected && (
            <div className="absolute inset-0 border-2 border-blue-500 rounded-md pointer-events-none" />
          )}
        </div>
        {/* Action Menu */}
        <div className="absolute top-2 right-2 z-10 opacity-0 transition-opacity group-hover:opacity-100">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="secondary"
                size="sm"
                className="h-7 w-7 p-0 shadow-lg bg-white/90 dark:bg-gray-800/90 hover:bg-white dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-600"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreVertical className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={onDuplicate} className="cursor-pointer">
                <Copy className="mr-2 h-4 w-4" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onExport} className="cursor-pointer">
                <Download className="mr-2 h-4 w-4" />
                Export
              </DropdownMenuItem>
              <Separator />
              {canDelete && (
                <DropdownMenuItem
                  onClick={onDelete}
                  className="text-destructive focus:text-destructive cursor-pointer"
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