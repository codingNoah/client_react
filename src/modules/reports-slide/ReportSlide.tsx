import { useCallback, useState, useRef, useEffect } from 'react';
import { useTheme } from '@/components/theme-provider';
import { cn } from '@/lib/utils';
import { SlideSidebar, EditorToolbar, CanvasEditor, MenuBar, AppHeader, Rulers, ElementsPanel} from './components';
import { useReportsStore } from './hooks/useReportsStore';
import { useSidebar } from '@/context/SidebarContext';
import { useGetPresentationContentUrlQuery, useGetPresentationByIdQuery } from '@/redux/api/presentations/presentationsApi';
import { useSearchParams } from 'react-router';
import { useAppDispatch } from '@/redux/hook';
import { loadFromServer } from '@/redux/api/reports/reportsSlice';

//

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
    presentationName,
    s3VersionId,
    isLoading,
    addSlide,
    updateSlide,
    deleteSlide,
    addElement,
    updateElement,
    deleteElement,
    setCurrentSlide,
    setSelectedElements,
    updateSettings,
    setPresentationMeta,
  } = useReportsStore();

  const selectedSlide = slides[currentSlideIndex];

  // Load presentation by id from querystring: /reports?presentationId=...
  const [params] = useSearchParams();
  const presentationId = params.get('presentationId') || undefined;
  const { data: contentMeta } = useGetPresentationContentUrlQuery(presentationId!, { skip: !presentationId });
  const { data: presentationMeta } = useGetPresentationByIdQuery(presentationId!, { skip: !presentationId });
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
    
    // Observe container size changes (e.g., when right ElementsPanel toggles)
    const ro = new ResizeObserver(() => updateContainerSize());
    if (containerRef.current) ro.observe(containerRef.current);

    window.addEventListener('resize', updateContainerSize);
    return () => {
      clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener('resize', updateContainerSize);
    };
  }, [isCollapsed]); 
  const [title, setTitle] = useState(presentationName);
  // Sync local title with store/name updates
  useEffect(() => {
    if (presentationName) setTitle(presentationName);
  }, [presentationName]);

  // When loading an existing presentation, populate name from backend metadata
  useEffect(() => {
    if (presentationId && presentationMeta?.name) {
      setTitle(presentationMeta.name);
      setPresentationMeta({
        presentationId,
        s3VersionId: contentMeta?.s3VersionId || s3VersionId || '',
        presentationName: presentationMeta.name,
      });
    }
  }, [presentationId, presentationMeta?.name, contentMeta?.s3VersionId, s3VersionId, setPresentationMeta]);

  return (
    <div className="flex flex-row gap-2 overflow-hidden h-full rounded-lg">
      <div className={cn(
        "flex h-full flex-1 min-w-0 p-4 flex-col bg-card rounded-lg",
        theme === 'dark' ? 'dark' : 'light'
      )}>
        {isLoading && (
          <div className="absolute right-6 top-4 z-20 flex items-center gap-2 text-xs text-muted-foreground">
            <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
            Saving...
          </div>
        )}
        <AppHeader 
        setTitle={setTitle}
        title={title || "Untitled Presentation"}/>
        
        <MenuBar
          onInsertText={() => setIsTextInsertionMode(true)}
          onInsertImage={() => {
            const clickInput = () => {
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
                    const el = {
                      id: `element-${Date.now()}`,
                      type: 'image',
                      position: { x: stageSize.width * 0.2, y: stageSize.height * 0.2 },
                      size: { width: 300, height: 200 },
                      rotation: 0,
                      zIndex: 1,
                      locked: false,
                      visible: true,
                      src: imageSrc,
                      alt: file.name,
                      style: { opacity: 1, brightness: 1, contrast: 1, saturation: 1, blur: 0 },
                    } as any;
                    addElement(el);
                  };
                  reader.readAsDataURL(file);
                }
                document.body.removeChild(input);
              };
              document.body.appendChild(input);
              input.click();
            };
            clickInput();
          }}
          onInsertShape={(shape) => {
            if (shape === 'line') {
              addElement({
                id: `element-${Date.now()}`,
                type: 'line',
                position: { x: stageSize.width * 0.25, y: stageSize.height * 0.5 },
                size: { width: 200, height: 4 },
                rotation: 0,
                zIndex: 1,
                locked: false,
                visible: true,
                points: [0, 0, 200, 0],
                style: { fill: 'transparent', stroke: '#111827', strokeWidth: 4 },
              } as any);
              return;
            }
            const base = {
              id: `element-${Date.now()}`,
              type: 'shape',
              position: { x: stageSize.width * 0.3, y: stageSize.height * 0.3 },
              size: { width: 200, height: 120 },
              rotation: 0,
              zIndex: 1,
              locked: false,
              visible: true,
              shapeType: shape,
              style: { fill: '#3b82f6', stroke: '#1e40af', strokeWidth: 2, opacity: 1 },
            } as any;
            addElement(base);
          }}
        />
        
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
            slideName={title || "Untitled Presentation"}
          />

          <div className="relative flex flex-1 overflow-hidden min-w-0">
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
            
            <div ref={containerRef} className="flex flex-1 overflow-hidden min-w-0">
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

          {/* <RightToolbar
            selectedElementIds={selectedElementIds}
            selectedSlide={selectedSlide}
            onElementUpdate={updateElement}
            onElementDelete={deleteElement}
          /> */}
        </div>
      </div>

      <ElementsPanel />
  </div>
  );
}