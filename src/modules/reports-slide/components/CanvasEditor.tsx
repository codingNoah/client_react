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
  onMouseMove,
  onStageSizeChange,
  onBaseScaleChange,
  onContentPositionChange,
}: CanvasEditorProps) {
  const { theme } = useTheme();
  const stageRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [baseScale, setBaseScale] = useState(1);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const slideWidth = 1920;
  const slideHeight = 1080;

  useEffect(() => {
    const updateStageSize = () => {
      const container = containerRef.current;
      if (container) {
        const containerRect = container.getBoundingClientRect();
        
        setContainerSize({ width: containerRect.width, height: containerRect.height });
        
        const stageWidth = containerRect.width;
        const stageHeight = containerRect.height;
        
        const contentWidth = stageWidth * 0.9;
        const contentHeight = stageHeight * 0.9;
        
        const scaleX = contentWidth / slideWidth;
        const scaleY = contentHeight / slideHeight;
        const calculatedBaseScale = Math.min(scaleX, scaleY);
        
        const newStageSize = {
          width: stageWidth,
          height: stageHeight,
        };
        
        setBaseScale(calculatedBaseScale);
        setStageSize(newStageSize);
        onStageSizeChange?.(newStageSize);
        onBaseScaleChange?.(calculatedBaseScale);
        
        // Calculate and pass content position
        const actualContentX = (containerRect.width - slideWidth * calculatedBaseScale * zoom) / 2;
        const actualContentY = (containerRect.height - slideHeight * calculatedBaseScale * zoom) / 2;
        const actualContentWidth = slideWidth * calculatedBaseScale * zoom;
        const actualContentHeight = slideHeight * calculatedBaseScale * zoom;
        
        onContentPositionChange?.({
          x: actualContentX,
          y: actualContentY,
          width: actualContentWidth,
          height: actualContentHeight
        });
      }
    };

    const timer = setTimeout(updateStageSize, 0);
    window.addEventListener('resize', updateStageSize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateStageSize);
    };
  }, [slideWidth, slideHeight, onStageSizeChange]);

  useEffect(() => {
    console.log('Container Size:', containerSize);
    console.log('Stage Size:', stageSize);
    console.log('Base Scale:', baseScale);
    console.log('Zoom:', zoom);
  }, [containerSize, stageSize, baseScale, zoom]);

  useEffect(() => {
    if (containerSize.width > 0 && containerSize.height > 0) {
      setStageSize(prev => ({ ...prev }));
      
      // Recalculate content position when zoom changes
      const actualContentX = (containerSize.width - slideWidth * baseScale * zoom) / 2;
      const actualContentY = (containerSize.height - slideHeight * baseScale * zoom) / 2;
      const actualContentWidth = slideWidth * baseScale * zoom;
      const actualContentHeight = slideHeight * baseScale * zoom;
      
      onContentPositionChange?.({
        x: actualContentX,
        y: actualContentY,
        width: actualContentWidth,
        height: actualContentHeight
      });
    }
  }, [zoom, containerSize, baseScale, slideWidth, slideHeight, onContentPositionChange]);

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