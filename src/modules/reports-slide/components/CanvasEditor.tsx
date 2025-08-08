import React, { useRef, useCallback, useEffect, useState } from 'react';
import { Stage, Layer, Rect, Text, Image as KonvaImage, Group } from 'react-konva';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';
import { Grid } from './Grid';
import { TransformableElement } from './TransformableElement';
import type { Slide, SlideElement as SlideElementType, SlideSettings } from '../types/slideTypes';

interface CanvasEditorProps {
  slide: Slide | undefined;
  selectedElementIds: string[];
  onElementSelect: (elementId: string | null) => void;
  onElementUpdate: (id: string, updates: Partial<SlideElementType>) => void;
  onElementDelete: (elementId: string) => void;
  zoom: number;
  settings: SlideSettings;
  containerSize: { width: number; height: number };
  onMouseMove?: (position: { x: number; y: number }) => void;
  onStageSizeChange?: (size: { width: number; height: number }) => void;
  onBaseScaleChange?: (baseScale: number) => void;
  onContentPositionChange?: (position: { x: number; y: number; width: number; height: number }) => void;
}

export function CanvasEditor({
  slide,
  selectedElementIds,
  onElementSelect,
  onElementUpdate,
  onElementDelete,
  zoom,
  settings,
  containerSize,
  onMouseMove,
  onStageSizeChange,
  onBaseScaleChange,
  onContentPositionChange,
}: CanvasEditorProps) {
  const { theme } = useTheme();
  const stageRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [baseScale, setBaseScale] = useState(1);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Calculate slide dimensions based on container size
  // Use 16:9 aspect ratio but scale appropriately for smaller screens
  const getSlideDimensions = () => {
    const containerWidth = containerSize.width;
    const containerHeight = containerSize.height;
    
    // Calculate the available space (90% of container)
    const availableWidth = containerWidth * 0.9;
    const availableHeight = containerHeight * 0.9;
    
    // For very small screens (like 1366x768), use a more aggressive approach
    if (containerWidth < 1200 || containerHeight < 800) {
      // Use 95% of available space for very small screens
      const verySmallWidth = availableWidth * 0.95;
      const verySmallHeight = availableHeight * 0.95;
      
      const aspectRatio = 16 / 9;
      let slideWidth, slideHeight;
      
      if (verySmallWidth / aspectRatio <= verySmallHeight) {
        slideWidth = verySmallWidth;
        slideHeight = verySmallWidth / aspectRatio;
      } else {
        slideHeight = verySmallHeight;
        slideWidth = verySmallHeight * aspectRatio;
      }
      
      return { width: slideWidth, height: slideHeight };
    }
    
    // For smaller screens, use the available space directly
    if (containerWidth < 1500 || containerHeight < 1000) {
      const aspectRatio = 16 / 9;
      
      let slideWidth, slideHeight;
      if (availableWidth / aspectRatio <= availableHeight) {
        // Width is the limiting factor
        slideWidth = availableWidth;
        slideHeight = availableWidth / aspectRatio;
      } else {
        // Height is the limiting factor
        slideHeight = availableHeight;
        slideWidth = availableHeight * aspectRatio;
      }
      
      return { width: slideWidth, height: slideHeight };
    }
    
    // For larger screens, use standard 1920x1080 but ensure it fits
    const maxSlideWidth = Math.min(1920, availableWidth);
    const maxSlideHeight = Math.min(1080, availableHeight);
    
    const aspectRatio = 16 / 9;
    let slideWidth, slideHeight;
    
    if (maxSlideWidth / aspectRatio <= maxSlideHeight) {
      slideWidth = maxSlideWidth;
      slideHeight = maxSlideWidth / aspectRatio;
    } else {
      slideHeight = maxSlideHeight;
      slideWidth = maxSlideHeight * aspectRatio;
    }
    
    return { width: slideWidth, height: slideHeight };
  };
  
  const { width: slideWidth, height: slideHeight } = getSlideDimensions();

  useEffect(() => {
    if (containerSize.width > 0 && containerSize.height > 0) {
      const stageWidth = containerSize.width;
      const stageHeight = containerSize.height;
      
      // For smaller screens where slide dimensions are already optimized
      // the baseScale should be 1 since the slide is sized to fit the available space
      const isVerySmallScreen = containerSize.width < 1200 || containerSize.height < 800;
      const isSmallScreen = containerSize.width < 1500 || containerSize.height < 1000;
      const calculatedBaseScale = (isVerySmallScreen || isSmallScreen) ? 1 : Math.min(
        (stageWidth * 0.9) / slideWidth,
        (stageHeight * 0.9) / slideHeight
      );
      
      const newStageSize = {
        width: stageWidth,
        height: stageHeight,
      };
      
      setBaseScale(calculatedBaseScale);
      setStageSize(newStageSize);
      onStageSizeChange?.(newStageSize);
      onBaseScaleChange?.(calculatedBaseScale);
      
      // Calculate actual content position and size
      const actualContentWidth = slideWidth * calculatedBaseScale * zoom;
      const actualContentHeight = slideHeight * calculatedBaseScale * zoom;
      const actualContentX = (containerSize.width - actualContentWidth) / 2;
      const actualContentY = (containerSize.height - actualContentHeight) / 2;
      
      onContentPositionChange?.({
        x: actualContentX,
        y: actualContentY,
        width: actualContentWidth,
        height: actualContentHeight
      });
    }
  }, [containerSize, slideWidth, slideHeight, zoom, onStageSizeChange, onBaseScaleChange, onContentPositionChange]);

  useEffect(() => {
    console.log('=== DEBUG INFO ===');
    console.log('Container Size:', containerSize);
    console.log('Available Space (90%):', {
      width: containerSize.width * 0.9,
      height: containerSize.height * 0.9
    });
    console.log('Slide Dimensions:', { width: slideWidth, height: slideHeight });
    console.log('Is Very Small Screen:', containerSize.width < 1200 || containerSize.height < 800);
    console.log('Is Small Screen:', containerSize.width < 1500 || containerSize.height < 1000);
    console.log('Stage Size:', stageSize);
    console.log('Base Scale:', baseScale);
    console.log('Zoom:', zoom);
    console.log('Calculated Content Area:', {
      width: slideWidth * baseScale * zoom,
      height: slideHeight * baseScale * zoom
    });
    console.log('Content Position:', {
      x: (containerSize.width - slideWidth * baseScale * zoom) / 2,
      y: (containerSize.height - slideHeight * baseScale * zoom) / 2
    });
    console.log('==================');
  }, [containerSize, stageSize, baseScale, zoom, slideWidth, slideHeight]);



  const handleStageClick = useCallback((e: any) => {
    if (e.target === e.target.getStage()) {
      onElementSelect(null);
    }
  }, [onElementSelect]);

  const handleMouseMove = useCallback((e: any) => {
    const stage = e.target.getStage();
    const pointerPosition = stage.getPointerPosition();
    if (pointerPosition) {
      setMousePosition(pointerPosition);
      onMouseMove?.(pointerPosition);
    }
  }, [onMouseMove]);

  const handleElementSelect = useCallback((elementId: string) => {
    onElementSelect(elementId);
  }, [onElementSelect]);

  const handleElementUpdate = useCallback((elementId: string, updates: Partial<SlideElementType>) => {
    onElementUpdate(elementId, updates);
  }, [onElementUpdate]);

  const handleElementDelete = useCallback((elementId: string) => {
    onElementDelete(elementId);
  }, [onElementDelete]);

  if (!slide) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="text-muted-foreground">No slide selected</div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-gray-50 dark:bg-gray-800">
      <div ref={containerRef} className="relative flex flex-1 items-center justify-center">
        

        <Stage
          ref={stageRef}
          width={containerSize.width}
          height={containerSize.height}
          onClick={handleStageClick}
          onMouseMove={handleMouseMove}
          className="shadow-lg"
        >
          <Layer>
            <Group
              x={(containerSize.width - slideWidth * baseScale * zoom) / 2}
              y={(containerSize.height - slideHeight * baseScale * zoom) / 2}
              scaleX={baseScale * zoom}
              scaleY={baseScale * zoom}
            >
              <Rect
                width={slideWidth}
                height={slideHeight}
                fill={slide.background.type === 'color' ? slide.background.value : '#ffffff'}
                stroke="#e5e7eb"
                strokeWidth={1}
              />
              
              {[...slide.elements]
                .sort((a, b) => a.zIndex - b.zIndex)
                .map((element) => (
                  <TransformableElement
                    key={element.id}
                    element={element}
                    isSelected={selectedElementIds.includes(element.id)}
                    onSelect={() => handleElementSelect(element.id)}
                    onUpdate={(updates) => handleElementUpdate(element.id, updates)}
                    onDelete={() => handleElementDelete(element.id)}
                    slideWidth={slideWidth}
                    slideHeight={slideHeight}
                  />
                ))}
            </Group>
          </Layer>
        </Stage>

        <div className="absolute bottom-4 right-4 rounded-md bg-black/50 px-2 py-1 text-xs text-white">
          {Math.round(zoom * 100)}%
        </div>

        <div className="absolute bottom-4 left-4 rounded-md bg-black/50 px-2 py-1 text-xs text-white">
          {Math.round(mousePosition.x)}, {Math.round(mousePosition.y)}
        </div>
      </div>
    </div>
  );
} 