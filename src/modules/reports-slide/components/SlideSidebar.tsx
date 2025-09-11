import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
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
// import { useTheme } from '@/components/theme-provider';
import type { Slide, SlideElement, ImageElement } from '../types/slideTypes';
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
// import { SlidePreviewModal } from './SlidePreviewModal';
import { TemplatePreviewModal } from '@/modules/property-listing/components/TemplatePreviewModal';
import ReiReportLockLogo from '@/assets/icons/rei_report_logo_lock.svg';
import { usePanelState } from '@/modules/reports-slide/components/hooks/usePanelState';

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
  onAddSlide: _onAddSlide,
  onDeleteSlide,
  onDuplicateSlide,
  onExportSlide,
  slideName,
}: SlideSidebarProps) {
  // const { theme } = useTheme();
  // const [isDragging, setIsDragging] = useState(false);
  const [isExporting, setIsExporting] = useState(false); // loader state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false); // preview loader state
  const [templateSlides, setTemplateSlides] = useState<{ id: string; thumbnail: string; title: string }[]>([]);

  // Cache a data URL for the watermark so html2canvas can render it reliably
  let WATERMARK_DATA_URL_CACHE: string | null = null;
  const getWatermarkDataUrl = async (): Promise<string> => {
    if (WATERMARK_DATA_URL_CACHE) return WATERMARK_DATA_URL_CACHE;
    try {
      const res = await fetch(ReiReportLockLogo as unknown as string, { mode: 'cors' });
      const blob = await res.blob();
      const reader = new FileReader();
      const p = new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
      });
      reader.readAsDataURL(blob);
      const dataUrl = await p;
      WATERMARK_DATA_URL_CACHE = dataUrl;
      return dataUrl;
    } catch {
      // Fallback to raw URL; may fail with CORS in some environments
      return (ReiReportLockLogo as unknown as string) || '';
    }
  };

  async function exportAllSlidesToPDF(slides: Slide[]) {
    console.log("Exporting slides", slides[0].id);
    // return;
    setIsExporting(true); // show loader

    if (!slides.length) {
      alert('No slides to export!');
      return;
    }
    // Determine intrinsic slide size and aspect ratio
    const baseWidthPx = slides[0]?.size?.width || 1920;
    const baseHeightPx = slides[0]?.size?.height || 1080;
    // Convert CSS px (assumed 96 DPI) to points (72 pt/in). This keeps output size reasonable
    const pxToPt = (px: number) => (px / 96) * 72;
    const pageWidthPt = pxToPt(baseWidthPx);
    const pageHeightPt = pxToPt(baseHeightPx);
    const orientation = pageWidthPt >= pageHeightPt ? "landscape" : "portrait";
    const pdf = new jsPDF({ orientation, unit: "pt", format: [pageWidthPt, pageHeightPt] });
    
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
            // If element carries a hyperlink, encode it into text content with an inline marker
            if ((element as any).hyperlink) {
              // Append a zero-width space carrying the link as data so we can detect bounds later
              (elementDiv as any).dataset.exportLink = (element as any).hyperlink;
            }
          } 
          else if (element.type === 'image') {
            const img = document.createElement('img');
            img.src = (element as ImageElement).src || '';
            img.alt = (element as ImageElement).alt || '';
            img.style.width = '100%';
            img.style.height = '100%';
            img.style.objectFit = 'contain';
            try { (img as any).crossOrigin = 'anonymous'; } catch {}
            elementDiv.appendChild(img);
          }
          else if (element.type === 'shape') {
            elementDiv.style.backgroundColor = '#dbeafe';
            elementDiv.style.border = '1px solid #bfdbfe';
            elementDiv.style.borderRadius = '4px';
          }
          
          slideContainer.appendChild(elementDiv);
        });
        
        // Append locked logo watermark (bottom-right, 20% of width)
        try {
          const logoUrl = await getWatermarkDataUrl();
          if (logoUrl) {
            const img = document.createElement('img');
            img.src = logoUrl;
            img.style.position = 'absolute';
            img.style.right = '12px';
            img.style.bottom = '12px';
            img.style.width = `${Math.round(1920 * 0.2)}px`;
            img.style.height = 'auto';
            img.style.pointerEvents = 'none';
            img.crossOrigin = 'anonymous';
            slideContainer.appendChild(img);
          }
        } catch {}

        exportContainer.appendChild(slideContainer);

        // Convert all images to data URLs to avoid CORS-tainted canvas or missing content
        const inlineAllImages = async () => {
          const images = Array.from(slideContainer.querySelectorAll('img')) as HTMLImageElement[];
          await Promise.all(images.map(async (node) => {
            const url = node.src;
            if (!url || url.startsWith('data:')) return;
            try {
              const resp = await fetch(url, { mode: 'cors', credentials: 'omit' });
              const blob = await resp.blob();
              const dataUrl = await new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result as string);
                reader.readAsDataURL(blob);
              });
              node.crossOrigin = 'anonymous' as any;
              node.src = dataUrl;
            } catch {
              // leave original URL if fetch fails
            }
          }));
        };
        try { await inlineAllImages(); } catch {}
        
        // Wait for all images to load in this slide to avoid blanks
        const imgs = Array.from(slideContainer.querySelectorAll('img')) as HTMLImageElement[];
        await Promise.all(
          imgs.map((im) => new Promise<void>((resolve) => {
            if ((im as any).complete && ((im as any).naturalWidth || 0) > 0) return resolve();
            im.onload = () => resolve();
            im.onerror = () => resolve();
          }))
        );
        
        const canvas = await html2canvas(slideContainer, {
          scale: 2, // higher scale for sharper output while keeping file size reasonable
          useCORS: true,
          logging: false, // Disabled logging to reduce overhead
          allowTaint: true, // Allow tainted canvas for better performance
          backgroundColor: slide.background.type === 'color' ? slide.background.value : '#ffffff'
        });
        // Build image data and fit to page preserving aspect ratio
        const imgData = canvas.toDataURL("image/jpeg", 0.9);
        const pdfW = pdf.internal.pageSize.getWidth();
        const pdfH = pdf.internal.pageSize.getHeight();
        const imgW = canvas.width;
        const imgH = canvas.height;
        const scale = Math.min(pdfW / imgW, pdfH / imgH);
        const drawW = imgW * scale;
        const drawH = imgH * scale;
        const offsetX = (pdfW - drawW) / 2;
        const offsetY = (pdfH - drawH) / 2;
        if (i > 0) pdf.addPage([pageWidthPt, pageHeightPt], orientation as any);
        pdf.addImage(imgData, "JPEG", offsetX, offsetY, drawW, drawH);
        // Add clickable rectangles for document links
        try {
          const linkNodes = Array.from(slideContainer.querySelectorAll('div[data-export-link]')) as HTMLDivElement[];
          for (const node of linkNodes) {
            const rect = node.getBoundingClientRect();
            const containerRect = slideContainer.getBoundingClientRect();
            const relX = rect.left - containerRect.left;
            const relY = rect.top - containerRect.top;
            const relW = rect.width;
            const relH = rect.height;
            const linkX = offsetX + (relX / slideContainer.clientWidth) * drawW;
            const linkY = offsetY + (relY / slideContainer.clientHeight) * drawH;
            const linkW = (relW / slideContainer.clientWidth) * drawW;
            const linkH = (relH / slideContainer.clientHeight) * drawH;
            const url = (node as any).dataset.exportLink as string;
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            pdf.link(linkX, linkY, linkW, linkH, { url });
          }
        } catch {}

        // Add hyperlink over the bottom-right watermark area
        try {
          const logicalLogoW = 1920 * 0.2; // matches DOM width basis
          const logicalLogoH = logicalLogoW * (canvas.height / Math.max(1, canvas.width)); // approximate, small variance is fine for link area
          const logoPxW = logicalLogoW * scale;
          const logoPxH = logicalLogoH * scale;
          const logoX = offsetX + drawW - logoPxW - (12 * scale);
          const logoY = offsetY + drawH - logoPxH - (12 * scale);
          // Place a link rectangle over the watermark
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          // @ts-ignore
          pdf.link(logoX, logoY, logoPxW, logoPxH, { url: 'https://dev.reisearch.com/' });
        } catch {}
      }
      
      pdf.save((slideName || "Untitled") + ".pdf");
    } catch (error) {
      console.error("Export failed:", error);
      const message = error instanceof Error ? error.message : String(error);
      alert(`Export failed: ${message}`);
    } finally {
      document.body.removeChild(exportContainer);
      setIsExporting(false); // hide loader

    }
  }
    
  // handleAddSlide is currently unused in this component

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
      "flex sidebar-width-control w-60 flex-col bg-background border-r border-gray-200 h-full min-h-0 shadow-sm transition-all duration-200",
      "data-[elements-expanded=true]:w-40"
    )}>
      {/* Header */}
      {/* <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50 dark:bg-gray-800 dark:border-gray-700">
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
      </div> */}

      {/* Slides List */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="p-3 space-y-2">
          {slides.map((slide, index) => (
            <SlideThumbnail
              key={slide.id}
              slide={slide}
              index={index}
              isSelected={index === selectedSlideIndex}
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
               disabled={isGeneratingPreview || isExporting}
               onClick={async () => {
                setIsGeneratingPreview(true); // Show loader
                try {
                  // Generate thumbnails for each slide using html2canvas similar to export, but smaller
                  const thumbnails: { id: string; thumbnail: string; title: string }[] = [];
                  const container = document.createElement('div');
                  container.style.position = 'fixed';
                  container.style.top = '-9999px';
                  container.style.left = '-9999px';
                  container.style.width = '1920px';
                  container.style.height = '1080px';
                  document.body.appendChild(container);
                  try {
                    for (const slide of slides) {
                      container.innerHTML = '';
                      const slideDiv = document.createElement('div');
                      slideDiv.style.width = '1920px';
                      slideDiv.style.height = '1080px';
                      slideDiv.style.position = 'relative';
                      slideDiv.style.backgroundColor = slide.background.type === 'color' ? slide.background.value : '#ffffff';
                      for (const element of slide.elements) {
                        const elDiv = document.createElement('div');
                        elDiv.style.position = 'absolute';
                        elDiv.style.left = `${element.position.x}px`;
                        elDiv.style.top = `${element.position.y}px`;
                        elDiv.style.width = `${element.size.width}px`;
                        elDiv.style.height = `${element.size.height}px`;
                        elDiv.style.transform = `rotate(${element.rotation}deg)`;
                        elDiv.style.transformOrigin = 'center center';
                        if (element.type === 'text') {
                          elDiv.style.fontFamily = (element as any).style?.fontFamily || 'Arial';
                          elDiv.style.fontSize = `${(element as any).style?.fontSize || 24}px`;
                          elDiv.style.color = (element as any).style?.color || '#000000';
                          elDiv.style.fontWeight = (element as any).style?.fontWeight || 'normal';
                          elDiv.style.lineHeight = ((element as any).style?.lineHeight ?? 1.2).toString();
                          elDiv.style.padding = '10px';
                          elDiv.style.whiteSpace = 'pre-wrap';
                          elDiv.style.wordBreak = 'break-word';
                          elDiv.textContent = (element as any).content || '';
                          elDiv.style.fontStyle = (element as any).style?.fontStyle || 'normal';
                          elDiv.style.textAlign = (element as any).style?.textAlign || 'left';
                          elDiv.style.textDecoration = (element as any).style?.textDecoration || 'none';
                        } else if (element.type === 'image') {
                          const img = document.createElement('img');
                          img.src = (element as any).src || '';
                          img.alt = (element as any).alt || '';
                          img.style.width = '100%';
                          img.style.height = '100%';
                          img.style.objectFit = 'contain';
                          elDiv.appendChild(img);
                        } else if (element.type === 'shape') {
                          elDiv.style.backgroundColor = '#dbeafe';
                          elDiv.style.border = '1px solid #bfdbfe';
                          elDiv.style.borderRadius = '4px';
                        }
                        slideDiv.appendChild(elDiv);
                      }
                      // Append locked logo watermark (bottom-right, 20% of width)
                      try {
                        const logoUrl = await getWatermarkDataUrl();
                        if (logoUrl) {
                          const img = document.createElement('img');
                          img.src = logoUrl;
                          img.style.position = 'absolute';
                          img.style.right = '12px';
                          img.style.bottom = '12px';
                          img.style.width = `${Math.round(1920 * 0.2)}px`;
                          img.style.height = 'auto';
                          img.style.pointerEvents = 'none';
                          img.crossOrigin = 'anonymous';
                          slideDiv.appendChild(img);
                        }
                      } catch {}

                      container.appendChild(slideDiv);
                      await new Promise(r => setTimeout(r, 50));
                      const canvas = await html2canvas(slideDiv, { scale: 1, useCORS: true });
                      const dataUrl = canvas.toDataURL('image/png');
                      thumbnails.push({ id: slide.id, thumbnail: dataUrl, title: slide.title });
                    }
                  } finally {
                    document.body.removeChild(container);
                  }
                  setTemplateSlides(thumbnails);
                  setIsPreviewOpen(true);
                } catch (error) {
                  console.error('Preview generation failed:', error);
                  alert('Failed to generate preview. Please try again.');
                } finally {
                  setIsGeneratingPreview(false); // Hide loader
                }
              }}
                         >
               {isGeneratingPreview ? (
                 <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
               ) : (
                 <Eye className="h-3 w-3" />
               )}
             </Button>
                         <Button
               variant="ghost"
               size="sm"
               className="h-7 w-7 p-0 hover:bg-gray-200 dark:hover:bg-gray-700"
               title="Export"
               onClick={() => exportAllSlidesToPDF(slides)}
               disabled={isExporting || isGeneratingPreview}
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
      
      {/* Preview Modal using TemplatePreviewModal for consistent full-canvas preview */}
      <TemplatePreviewModal
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        templateId="reports-slide-preview"
        slidesOverride={templateSlides}
        titleOverride="Slides Preview"
        hideActions
      />
    </div>
  );
}

// Component to render a preview of the actual slide content
function SlidePreview({ slide }: { slide: Slide }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setContainerSize({ width: rect.width, height: rect.height });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  const rawScale = containerSize.width / slide.size.width || 0
    
  const baseScale = rawScale
  
  return (
    <div
      ref={containerRef}
      className="w-full h-full relative overflow-hidden"
      style={{
        contain: 'strict'
      }}
    >
      <div
        className="absolute origin-top-left overflow-hidden"
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${baseScale || 0})`,
          clipPath: 'inset(0 0 0 0)'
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
      {[...slide.elements]
        .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0))
        .filter(element => {
          // Only render elements that are at least partially within the slide boundaries
          const elementRight = element.position.x + element.size.width;
          const elementBottom = element.position.y + element.size.height;
          return element.position.x < slide.size.width && 
                 element.position.y < slide.size.height && 
                 elementRight > 0 && 
                 elementBottom > 0;
        })
        .map((element) => (
          <SlideElementPreview 
            key={element.id} 
            element={element} 
            scale={baseScale}
          />
        ))}
    </div>
    </div>
  );
}

// Component to render individual slide elements in preview
function SlideElementPreview({ element, scale }: { element: SlideElement, scale: number }) {
  
  const elementStyle = {
    position: 'absolute' as const,
    left: `${element.position.x}px`, // Use original positions
    top: `${element.position.y}px`,
    width: `${element.size.width}px`, // Use original sizes
    height: `${element.size.height}px`,
    transform: `rotate(${element.rotation}deg)`,
    transformOrigin: 'center center',
    overflow: 'hidden' as const,
    boxSizing: 'content-box' as const,
  };
  

  switch (element.type) {
    case 'text':
      const textStyle = (element as any).style || {};
      const fontSize = textStyle.fontSize || 16;
      const lineHeight = textStyle.lineHeight || 1.2;
      const padding = 8; // matches EditableTextElement x/y
      // Mirror EditableTextElement's effective width constraint
      
      return (
        <div
          style={{
            ...elementStyle,
            fontFamily: textStyle.fontFamily || 'Arial',
            color: textStyle.color || '#000000',
            textAlign: textStyle.textAlign || 'left',
            textDecoration: textStyle.textDecoration || 'none',
            fontWeight: textStyle.fontWeight || 'normal',
            fontStyle: textStyle.fontStyle || 'normal',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: `${padding}px`,
              top: `${padding}px`,
              width: `${element.size.width}px`,
              height: `${Math.max(1, element.size.height - padding * 2)}px`,
              fontSize: `${fontSize}px`,
              lineHeight: lineHeight,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              overflow: 'hidden',
              boxSizing: 'content-box',
            }}
          >
            {(element as any).content || ''}
          </div>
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
  canDelete,
  onSelect,
  onDelete,
  onDuplicate,
  onExport,
}: SlideThumbnailProps) {
  // const { theme } = useTheme();
  const { isExpanded } = usePanelState();

  return (
    <div className="flex items-start gap-3">
      <div className="flex items-center gap-2">
        {/* Slide Number on Left Side */}
        <span className={cn(
          "flex-shrink-0  flex items-center justify-center rounded-full text-sm font-medium transition-all",
          
        )}>
          {index + 1}
        </span>

        {/* Slide Content */}
        <div
          className={cn(
            "group relative cursor-pointer rounded-lg border-2 transition-all duration-200 hover:shadow-lg overflow-hidden",
            isSelected
              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md"
              : "border-transparent hover:border-gray-300 dark:hover:border-gray-600"
          )}
          onClick={onSelect}
        >
          {/* Slide Preview */}
          <div className={cn("relative aspect-[16/9] sidebar-thumbnail-control overflow-hidden rounded-md", isExpanded ? "h-16" : "h-24")} >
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
    </div>
  );
} 