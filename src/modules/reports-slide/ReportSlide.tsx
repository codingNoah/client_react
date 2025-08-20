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

  useEffect(() => {
    const fetchAndLoad = async () => {
      if (presentationId && contentMeta?.url) {
        const res = await fetch(contentMeta.url);
        const json = await res.json();
        const slidesFromServer = (json?.slides || []) as any[];
        dispatch(loadFromServer({ presentationId, s3VersionId: contentMeta.s3VersionId, slides: slidesFromServer }));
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