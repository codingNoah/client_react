import { useCallback, useState, useRef, useEffect } from 'react';
import { useTheme } from '@/components/theme-provider';
import { cn } from '@/lib/utils';
import { SlideSidebar, EditorToolbar, CanvasEditor, RightToolbar, MenuBar, AppHeader, Rulers } from './components';
import { useReportsStore } from './hooks/useReportsStore';
import { useSidebar } from '@/context/SidebarContext';
import { useGetPresentationContentUrlQuery } from '@/redux/api/presentations/presentationsApi';
import { useSearchParams } from 'react-router';
import { useAppDispatch } from '@/redux/hook';
import { loadFromServer } from '@/redux/api/reports/reportsSlice';
import type { Slide, SlideElement } from './types/slideTypes';

export default function ReportSlide() {
  const { theme } = useTheme();
  const { isCollapsed } = useSidebar();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [, setBaseScale] = useState(1);
  const [contentPosition, setContentPosition] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [isTextInsertionMode, setIsTextInsertionMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const {
    slides,
    currentSlideIndex,
    selectedElementIds,
    settings,
    addSlide,
    updateSlide,
    deleteSlide,
    addElement,
    updateElement,
    deleteElement,
    setCurrentSlide,
    setSelectedElements,
    updateSettings,
  } = useReportsStore();

  const selectedSlide = slides[currentSlideIndex];

  // Load presentation by id from querystring: /reports?presentationId=...
  const [params] = useSearchParams();
  const presentationId = params.get('presentationId') || undefined;
  const { data: contentMeta } = useGetPresentationContentUrlQuery(presentationId!, { skip: !presentationId });
  const dispatch = useAppDispatch();

  // Normalize server slides to editor shape
  const normalizeSlides = (serverSlides: any[]): Slide[] => {
    const defaultSlideSize = { width: 1920, height: 1080 };
    return (serverSlides || []).map((s: any, idx: number) => {
      const elements: SlideElement[] = (s?.elements || []).map((el: any, i: number) => {
        const base = {
          id: String(el.id ?? `el-${idx}-${i}`),
          position: {
            x: Number(el?.position?.x ?? 0),
            y: Number(el?.position?.y ?? 0),
          },
          size: {
            width: Number(el?.size?.width ?? 100),
            height: Number(el?.size?.height ?? 40),
          },
          rotation: Number(el?.rotation ?? 0),
          zIndex: Number(el?.zIndex ?? (i + 1)),
          locked: Boolean(el?.locked ?? false),
          visible: el?.visible ?? true,
        };

        if (el?.type === 'text') {
          const weight = el?.style?.fontWeight;
          const fontWeight = typeof weight === 'number' ? (weight >= 700 ? 'bold' : 'normal') : (weight || 'normal');
          return {
            ...base,
            type: 'text',
            content: String(el?.content ?? ''),
            style: {
              fontSize: Number(el?.style?.fontSize ?? 16),
              fontFamily: String(el?.style?.fontFamily ?? 'Arial'),
              fontWeight,
              fontStyle: String(el?.style?.fontStyle ?? 'normal'),
              textDecoration: String(el?.style?.textDecoration ?? 'none'),
              color: String(el?.style?.color ?? '#000000'),
              textAlign: (el?.style?.textAlign ?? 'left') as any,
              lineHeight: Number(el?.style?.lineHeight ?? 1.2),
            },
          } as SlideElement;
        }

        if (el?.type === 'image') {
          return {
            ...base,
            type: 'image',
            src: String(el?.content ?? ''),
            alt: String(el?.alt ?? 'Image'),
            style: {
              opacity: Number(el?.style?.opacity ?? 1),
              brightness: Number(el?.style?.brightness ?? 1),
              contrast: Number(el?.style?.contrast ?? 1),
              saturation: Number(el?.style?.saturation ?? 1),
              blur: Number(el?.style?.blur ?? 0),
            },
          } as SlideElement;
        }

        // Map rect -> shape
        if (el?.type === 'rect') {
          return {
            ...base,
            type: 'shape',
            shapeType: 'rectangle',
            style: {
              fill: String(el?.style?.fill ?? '#3b82f6'),
              stroke: String(el?.style?.stroke ?? '#1e40af'),
              strokeWidth: Number(el?.style?.strokeWidth ?? 0),
              opacity: Number(el?.style?.opacity ?? 1),
              shadowColor: String(el?.style?.shadowColor ?? 'transparent'),
              shadowBlur: Number(el?.style?.shadowBlur ?? 0),
              shadowOffsetX: Number(el?.style?.shadowOffsetX ?? 0),
              shadowOffsetY: Number(el?.style?.shadowOffsetY ?? 0),
            },
          } as SlideElement;
        }

        // Fallback – treat unknown as text to avoid crashes
        return {
          ...base,
          type: 'text',
          content: String(el?.content ?? ''),
          style: {
            fontSize: 16,
            fontFamily: 'Arial',
            fontWeight: 'normal',
            fontStyle: 'normal',
            textDecoration: 'none',
            color: '#000000',
            textAlign: 'left',
            lineHeight: 1.2,
          },
        } as SlideElement;
      });

      return {
        id: String(s?.id ?? `slide-${idx + 1}`),
        title: String(s?.title ?? `Slide ${idx + 1}`),
        elements,
        background: {
          type: (s?.background?.type ?? 'color') as any,
          value: String(s?.background?.value ?? '#ffffff'),
        },
        size: {
          width: Number(s?.size?.width ?? defaultSlideSize.width),
          height: Number(s?.size?.height ?? defaultSlideSize.height),
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as Slide;
    });
  };

  useEffect(() => {
    const fetchAndLoad = async () => {
      if (presentationId && contentMeta?.url) {
        const res = await fetch(contentMeta.url);
        const json = await res.json();
        const slidesFromServer = (json?.slides || []) as any[];
        const normalized = normalizeSlides(slidesFromServer);
        dispatch(loadFromServer({ presentationId, s3VersionId: contentMeta.s3VersionId, slides: normalized }));
      }
    };
    fetchAndLoad();
  }, [presentationId, contentMeta?.url, contentMeta?.s3VersionId, dispatch]);

  // Get the actual selected elements from the current slide
  const selectedElements = selectedSlide 
    ? selectedSlide.elements.filter(element => selectedElementIds.includes(element.id))
    : [];

  const handleSlideSelect = useCallback((slideId: string) => {
    const slideIndex = slides.findIndex(slide => slide.id === slideId);
    if (slideIndex !== -1) {
      setCurrentSlide(slideIndex);
      setSelectedElements([]);
    }
  }, [slides, setCurrentSlide, setSelectedElements]);

  const handleElementSelect = useCallback((elementId: string | null) => {
    if (elementId) {
      setSelectedElements([elementId]);
    } else {
      setSelectedElements([]);
    }
  }, [setSelectedElements]);

  const handleZoomChange = useCallback((newZoom: number) => {
    updateSettings({ zoom: Math.max(0.1, Math.min(3, newZoom)) });
  }, [updateSettings]);

  useEffect(() => {
    const updateContainerSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        console.log('ReportSlide - Container Rect:', rect);
        console.log('ReportSlide - Window Size:', { width: window.innerWidth, height: window.innerHeight });
        console.log('ReportSlide - Sidebar Collapsed:', isCollapsed);
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };

    // Immediate update
    updateContainerSize();
    
    // Delayed update to ensure DOM has fully updated after sidebar state change
    const timer = setTimeout(updateContainerSize, 150);
    
    window.addEventListener('resize', updateContainerSize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateContainerSize);
    };
  }, [isCollapsed]); 
  const [title, setTitle] = useState("Untitled Presentation");
  console.log("titledata",title)

  return (
    <div className={cn(
      "flex h-full w-full flex-col bg-background",
      theme === 'dark' ? 'dark' : 'light'
    )}>
      <AppHeader 
      setTitle={setTitle}
      title={title}/>
      
      <MenuBar />
      
      <EditorToolbar
        selectedElementIds={selectedElementIds}
        selectedElements={selectedElements}
        zoom={settings.zoom}
        onZoomChange={handleZoomChange}
        onAddElement={addElement}
        onElementUpdate={updateElement}
        currentSlideIndex={currentSlideIndex}
        onTextInsertionModeChange={setIsTextInsertionMode}
        isTextInsertionMode={isTextInsertionMode}
        slideWidth={stageSize.width}
        slideHeight={stageSize.height}
        onAddSlide={addSlide}
        selectedSlide={selectedSlide}
        onUpdateSlide={(id, updates) => updateSlide(id, updates)}
      />

      <div className="flex flex-1 overflow-hidden">
        <SlideSidebar
          slides={slides}
          selectedSlideIndex={currentSlideIndex}
          onSlideSelect={handleSlideSelect}
          onAddSlide={addSlide}
          onDeleteSlide={deleteSlide}
          slideName={title}
        />

        <div className="relative flex flex-1 overflow-hidden">
          {/* Rulers positioned around the CanvasEditor border */}
          <div className="absolute inset-0 pointer-events-none z-10">
            <Rulers
              width={containerSize.width}
              height={containerSize.height}
              zoom={settings.zoom}
              mousePosition={mousePosition}
              stageSize={stageSize}
              contentPosition={contentPosition}
            />
          </div>
          
          <div ref={containerRef} className="flex flex-1 overflow-hidden">
            <CanvasEditor
              slide={selectedSlide}
              selectedElementIds={selectedElementIds}
              onElementSelect={handleElementSelect}
              onElementUpdate={updateElement}
              onElementDelete={deleteElement}
              zoom={settings.zoom}
              containerSize={containerSize}
              isTextInsertionMode={isTextInsertionMode}
              onTextInsertionModeChange={setIsTextInsertionMode}
              onAddElement={addElement}
              onMouseMove={setMousePosition}
              onStageSizeChange={setStageSize}
              onBaseScaleChange={setBaseScale}
              onContentPositionChange={setContentPosition}
            />
          </div>
        </div>

        <RightToolbar
          selectedElementIds={selectedElementIds}
          selectedSlide={selectedSlide}
          onElementUpdate={updateElement}
          onElementDelete={deleteElement}
        />
      </div>
    </div>
  );
}