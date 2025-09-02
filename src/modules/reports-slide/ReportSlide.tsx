import { useCallback, useState, useRef, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { cn } from '@/lib/utils';
import { SlideSidebar, EditorToolbar, CanvasEditor, AppHeader, Rulers, ElementsPanel} from './components';
import { useReportsActions } from './hooks/useReportsActions';
import { useSlides, useCurrentSlideIndex, useSelectedElementIds, useSettings, usePresentationMeta } from './hooks/useReportsSelectors';
import { useSidebar } from '@/context/SidebarContext';
import { useGetPresentationContentUrlQuery, useGetPresentationByIdQuery, usePutPresentationContentMutation } from '@/redux/api/presentations/presentationsApi';
import { PropertyDataProvider } from '@/modules/property-listing/context/PropertyDataContext';
import { useSearchParams } from 'react-router';
import { useAppDispatch } from '@/redux/hook';
import { loadFromServer, setServerVersion } from '@/redux/api/reports/reportsSlice';
import { useGetPropertyCoreForEditQuery } from '@/redux/api/property/propertyApi';
import { rehydrateSlides } from './utils/rehydrate';
import { buildPresentationContent } from './utils/normalize';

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
  
  // Select only the slices we need
  const slides = useSlides();
  const currentSlideIndex = useCurrentSlideIndex();
  const selectedElementIds = useSelectedElementIds();
  const settings = useSettings();
  const { presentationName, s3VersionId } = usePresentationMeta();

  // Stable action creators
  const {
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
  } = useReportsActions();

  const selectedSlide = slides[currentSlideIndex];

  // Load presentation by id from querystring: /reports?presentationId=...
  const [params] = useSearchParams();
  const presentationId = params.get('presentationId') || undefined;
  const { data: contentMeta, isFetching: isFetchingContentMeta } = useGetPresentationContentUrlQuery(presentationId!, { skip: !presentationId });
  const { data: presentationMeta, isFetching: isFetchingPresentationMeta } = useGetPresentationByIdQuery(presentationId!, { skip: !presentationId });
  const [putContent] = usePutPresentationContentMutation();
  const dispatch = useAppDispatch();
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [isLoadingSlides, setIsLoadingSlides] = useState(false);

  // Reset initial-load flag when switching to a new presentation
  useEffect(() => {
    setHasLoadedOnce(false);
  }, [presentationId]);

  useEffect(() => {
    const fetchAndLoad = async () => {
      if (presentationId && contentMeta?.url) {
        try {
          setIsLoadingSlides(true);
          const res = await fetch(contentMeta.url);
          const json = await res.json();
          const slidesFromServer = (json?.slides || []) as any[];
          // Preserve currently selected slide id if possible
          const currentSlide = slides[currentSlideIndex];
          dispatch(loadFromServer({ presentationId, s3VersionId: contentMeta.s3VersionId, slides: slidesFromServer }));
          if (currentSlide) {
            const idx = slidesFromServer.findIndex((s: any) => s.id === currentSlide.id);
            if (idx >= 0) {
              setCurrentSlide(idx);
            }
          }
          // Attempt client-side rehydrate when propertyId is present in metadata
          const propId = (presentationMeta as any)?.propertyId as string | undefined;
          const propertyData = (presentationMeta as any)?.propertyData || undefined; // optional future optimization
          if (propId) {
            try {
              // Prefer context provider on the right panel if available later; for now, rely on backend meta or skip
              // If no property snapshot, we leave rehydrate to the right panel manual refresh
              if (propertyData) {
                const { slides: rehydrated, changed } = rehydrateSlides(slidesFromServer, propertyData);
                if (changed) {
                  const envelope = buildPresentationContent(rehydrated);
                  await putContent({ id: presentationId, content: envelope as any, s3VersionId: contentMeta.s3VersionId, idempotencyKey: crypto.randomUUID() }).unwrap();
                }
              }
            } catch (e) {
              // non-blocking
              console.warn('rehydrate-on-open failed', e);
            }
          }
          setHasLoadedOnce(true);
        } 
        catch (error) {
          console.error('Error loading presentation:', error);
        } finally {
          setIsLoadingSlides(false);
        }
      }
    };
    fetchAndLoad();
  }, [presentationId, contentMeta?.url, contentMeta?.s3VersionId, dispatch]);

  // Note: do not mark loaded based solely on having any slides in store,
  // because the default state contains a placeholder slide.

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
  const [title, setTitle] = useState(presentationName || "Untitled Presentation");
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
  }, [presentationId, presentationMeta?.name]);

  const isOpening = Boolean(presentationId) && !hasLoadedOnce && (isFetchingContentMeta || isFetchingPresentationMeta || isLoadingSlides);

  const propertyId = (presentationMeta as any)?.propertyId as string | undefined;
  const { data: propertyResp } = useGetPropertyCoreForEditQuery(propertyId!, { skip: !propertyId });

  const PanelWithContext = (
    propertyId ? (
      <PropertyDataProvider key={`prop-${propertyId}`} propertyId={propertyId}>
        <ElementsPanel />
      </PropertyDataProvider>
    ) : (
      <ElementsPanel />
    )
  );

  // Rehydrate from latest property data once slides are loaded and property is available
  useEffect(() => {
    if (!presentationId) return;
    if (!hasLoadedOnce) return; // wait until slides loaded
    if (!propertyId || !propertyResp?.data) return;
    try {
      const p = propertyResp.data as any;
      const buildHydrationFromProperty = (prop: any) => ({
        property: {
          address: { full: prop?.location || '' },
          images: Array.isArray(prop?.images) ? prop.images : [],
          price: prop?.price ?? undefined,
          bedrooms: prop?.bedrooms ?? undefined,
          bathrooms: prop?.bathrooms ?? undefined,
          // Backend bindings expect property.squareFeet; our data uses propertySize
          squareFeet: (prop?.propertySize ?? prop?.squareFeet) ?? undefined,
          lotSize: prop?.lotSize ?? undefined,
          description: prop?.description ?? undefined,
          features: Array.isArray(prop?.features) ? prop.features : undefined,
          agent: prop?.agent ? {
            name: prop.agent.name ?? undefined,
            phone: prop.agent.phone ?? undefined,
            email: prop.agent.email ?? undefined,
          } : undefined,
        },
      });
      const hydration = buildHydrationFromProperty(p);
      const { slides: rehydrated, changed } = rehydrateSlides(slides as any, hydration.property);
      if (!changed) return;
      (async () => {
        const envelope = buildPresentationContent(rehydrated as any);
        const resp = await putContent({ id: presentationId, content: envelope as any, s3VersionId: (s3VersionId || contentMeta?.s3VersionId || ''), idempotencyKey: crypto.randomUUID() }).unwrap();
        // Update local store slides immediately so UI reflects latest values
        try {
          dispatch(loadFromServer({ presentationId, s3VersionId: resp?.s3VersionId || (s3VersionId || ''), slides: rehydrated as any }));
        } catch (_) {}
        if (resp?.s3VersionId) dispatch(setServerVersion(resp.s3VersionId));
      })();
    } catch (e) {
      console.warn('rehydrate failed', e);
    }
  }, [presentationId, hasLoadedOnce, propertyId, propertyResp?.data, slides, s3VersionId]);

  return (
    <div className="flex flex-row gap-2 overflow-hidden h-full rounded-lg relative">
      <div className={cn(
        "flex h-full flex-1 min-w-0 p-4 flex-col bg-card rounded-lg",
        theme === 'dark' ? 'dark' : 'light'
      )}>
        
        <AppHeader 
          setTitle={setTitle}
          title={title}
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

        <div className="flex flex-1 overflow-hidden border border-border rounded-[0.5rem]">
          <SlideSidebar
            slides={slides}
            selectedSlideIndex={currentSlideIndex}
            onSlideSelect={handleSlideSelect}
            onAddSlide={addSlide}
            onDeleteSlide={deleteSlide}
            slideName={title}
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

      {propertyId ? (
        <PropertyDataProvider propertyId={propertyId}>
          {PanelWithContext}
        </PropertyDataProvider>
      ) : (
        PanelWithContext
      )}

      {isOpening && (
        <div className="absolute inset-0 z-50 bg-background/70 backdrop-blur-sm flex items-center justify-center">
          <div className="flex items-center gap-3 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading presentation…</span>
          </div>
        </div>
      )}
  </div>
  );
}