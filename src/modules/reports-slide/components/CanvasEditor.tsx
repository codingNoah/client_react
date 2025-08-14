import React, { useRef, useCallback, useEffect, useState } from 'react';
import { Stage, Layer, Rect, Text, Image as KonvaImage, Group } from 'react-konva';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';
import { Grid } from './Grid';
import { TransformableElement } from './TransformableElement';
import { EditableTextElement } from './EditableTextElement';
import { TextEditor } from './TextEditor';
import type { Slide, SlideElement as SlideElementType, SlideSettings } from '../types/slideTypes';
import { v4 as uuidv4 } from 'uuid';

interface CanvasEditorProps {
  slide: Slide | undefined;
  selectedElementIds: string[];
  onElementSelect: (elementId: string | null) => void;
  onElementUpdate: (id: string, updates: Partial<SlideElementType>) => void;
  onElementDelete: (elementId: string) => void;
  zoom: number;
  settings: SlideSettings;
  containerSize: { width: number; height: number };
  isTextInsertionMode: boolean;
  onTextInsertionModeChange: (isActive: boolean) => void;
  onAddElement: (element: SlideElementType) => void;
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
  isTextInsertionMode,
  onTextInsertionModeChange,
  onAddElement,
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

  const [editingElementId, setEditingElementId] = useState<string | null>(null);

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
    if (onContentPositionChange) {
      const contentWidth = slideWidth * baseScale * zoom;
      const contentHeight = slideHeight * baseScale * zoom;
      const contentX = (containerSize.width - contentWidth) / 2;
      const contentY = (containerSize.height - contentHeight) / 2;
      
      onContentPositionChange({
        x: contentX,
        y: contentY,
        width: contentWidth,
        height: contentHeight
      });
    }
  }, [containerSize, stageSize, baseScale, zoom, slideWidth, slideHeight, onContentPositionChange]);



  const handleStageClick = useCallback((e: any) => {
    console.log('🎯 CanvasEditor: Stage clicked, target:', e.target);
    console.log('🎯 CanvasEditor: isTextInsertionMode:', isTextInsertionMode);
    console.log('🎯 CanvasEditor: Event propagation stopped');
    
    // Stop event propagation to prevent multiple handlers
    e.cancelBubble = true;
    if (e.evt) {
      e.evt.stopPropagation();
    }
    
    if (isTextInsertionMode) {
      console.log('📝 CanvasEditor: Creating new text element');
      // Convert screen coordinates to slide coordinates
      const stage = e.target.getStage();
      const stageRect = stage.container().getBoundingClientRect();
      const mouseX = e.evt.clientX - stageRect.left;
      const mouseY = e.evt.clientY - stageRect.top;
      
      // Convert to slide coordinates
      const contentOffsetX = (containerSize.width - slideWidth * baseScale * zoom) / 2;
      const contentOffsetY = (containerSize.height - slideHeight * baseScale * zoom) / 2;
      const slideX = (mouseX - contentOffsetX) / (baseScale * zoom);
      const slideY = (mouseY - contentOffsetY) / (baseScale * zoom);
      
      // Calculate text element size (90% of slide width)
      const textWidth = slideWidth * 0.9;
      
      // Create a new text element with placeholder text at the clicked position
      const newTextElement: SlideElementType = {
        id: uuidv4(),
        type: 'text',
        position: { x: slideX, y: slideY },
        size: { width: textWidth, height: 50 },
        rotation: 0,
        zIndex: (slide?.elements.length || 0) + 1, // Use proper z-index
        locked: false,
        visible: true,
        content: '', // Start with empty content, not placeholder text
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
      };
      
      console.log('✨ CanvasEditor: Created text element:', newTextElement);
      
      // Add the element and immediately start editing it
      onAddElement(newTextElement);
      onTextInsertionModeChange(false);
      
      console.log('🔄 CanvasEditor: Called onAddElement and disabled text insertion mode');
      
      // Immediately start editing the newly created text element
      // This makes it work like Google Slides - text field appears immediately
      setTimeout(() => {
        console.log('⏰ CanvasEditor: Setting editing element ID:', newTextElement.id);
        setEditingElementId(newTextElement.id);
      }, 100); // Small delay to ensure element is added to the store
    } else {
      // Check if we clicked on empty space (not on an element)
      const clickedOnElement = e.target.hasName && e.target.hasName();
      const clickedOnStage = e.target === e.target.getStage();
      const clickedOnSlide = e.target.hasName && e.target.hasName('slide-background');
      
      console.log('CanvasEditor: Click analysis:', {
        clickedOnElement,
        clickedOnStage,
        clickedOnSlide,
        targetName: e.target.hasName ? e.target.getName() : 'no-name'
      });
      
      // If clicked on empty space (stage or slide background), clear selection
      if (clickedOnStage || clickedOnSlide) {
        console.log('CanvasEditor: Clicked on empty space, clearing selection');
        onElementSelect(null);
        // Also exit edit mode if we were editing
        if (editingElementId) {
          console.log('CanvasEditor: Exiting edit mode due to click outside');
          setEditingElementId(null);
        }
      }
    }
  }, [isTextInsertionMode, onElementSelect, onTextInsertionModeChange, containerSize, slideWidth, slideHeight, baseScale, zoom, theme, slide, onAddElement, editingElementId]);





  const handleElementSelect = useCallback((elementId: string) => {
    console.log('CanvasEditor: Element selected:', elementId);
    
    // If we're currently editing a different element, exit edit mode first
    if (editingElementId && editingElementId !== elementId) {
      console.log('CanvasEditor: Switching from editing element, exiting edit mode');
      setEditingElementId(null);
    }
    
    onElementSelect(elementId);
  }, [onElementSelect, editingElementId]);

  const handleElementUpdate = useCallback((elementId: string, updates: Partial<SlideElementType>) => {
    onElementUpdate(elementId, updates);
  }, [onElementUpdate]);

  const handleElementDelete = useCallback((elementId: string) => {
    onElementDelete(elementId);
  }, [onElementDelete]);

  // Removed auto-edit logic - text elements will now appear with resizer and placeholder text

  // Text editing handlers
  const handleStartTextEdit = useCallback((elementId: string) => {
    console.log('CanvasEditor: Starting text edit for element:', elementId);
    setEditingElementId(elementId);
  }, []);

  const handleEndTextEdit = useCallback(() => {
    console.log('CanvasEditor: Ending text edit');
    setEditingElementId(null);
  }, []);

  const handleTextEditSave = useCallback((elementId: string, content: string) => {
    onElementUpdate(elementId, { content });
    setEditingElementId(null);
    // Ensure the element remains selected so it can be edited again
    if (!selectedElementIds.includes(elementId)) {
      onElementSelect(elementId);
    }
  }, [onElementUpdate, onElementSelect, selectedElementIds]);

  const handleTextEditCancel = useCallback(() => {
    setEditingElementId(null);
  }, []);

  // Handle escape key to exit text insertion mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isTextInsertionMode) {
        onTextInsertionModeChange(false);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isTextInsertionMode, onTextInsertionModeChange]);

  if (!slide) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="text-muted-foreground">No slide selected</div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-gray-50 dark:bg-gray-800">
      <div 
        ref={containerRef} 
        className="relative flex flex-1 items-center justify-center"
      >
        

        <Stage
          ref={stageRef}
          width={containerSize.width}
          height={containerSize.height}
          onClick={handleStageClick}
          className={cn("shadow-lg", isTextInsertionMode && "cursor-crosshair")}
        >
          <Layer>
            <Group
              x={(containerSize.width - slideWidth * baseScale * zoom) / 2}
              y={(containerSize.height - slideHeight * baseScale * zoom) / 2}
              scaleX={baseScale * zoom}
              scaleY={baseScale * zoom}
            >
              <Rect
                name="slide-background"
                width={slideWidth}
                height={slideHeight}
                fill={slide.background.type === 'color' ? slide.background.value : '#ffffff'}
                stroke="#e5e7eb"
                strokeWidth={1}
              />
              

              {[...slide.elements]
                .sort((a, b) => a.zIndex - b.zIndex)
                .map((element) => {
                  // For text elements, use EditableTextElement
                  if (element.type === 'text') {
                    return (
                      <EditableTextElement
                        key={element.id}
                        id={element.id}
                        position={element.position}
                        size={element.size}
                        content={element.content}
                        rotation={element.rotation}
                        style={element.style}
                        isSelected={selectedElementIds.includes(element.id)}
                        isEditing={editingElementId === element.id}
                        onSelect={() => handleElementSelect(element.id)}
                        onUpdate={(updates) => handleElementUpdate(element.id, updates)}
                        onDelete={() => handleElementDelete(element.id)}
                        onStartEdit={() => handleStartTextEdit(element.id)}
                        onEndEdit={() => handleEndTextEdit()}
                        slideWidth={slideWidth}
                        slideHeight={slideHeight}
                      />
                    );
                  }
                  
                  // For other elements, use TransformableElement
                  return (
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
                  );
                })}
            </Group>
          </Layer>
        </Stage>

        <div className="absolute bottom-4 right-4 rounded-md bg-black/50 px-2 py-1 text-xs text-white">
          {Math.round(zoom * 100)}%
        </div>


        


        {/* Text editor overlay */}
        {editingElementId && slide && (() => {
          const editingElement = slide.elements.find(el => el.id === editingElementId);
          console.log('CanvasEditor: Rendering TextEditor overlay for element:', editingElement);
          console.log('CanvasEditor: editingElementId:', editingElementId);
          console.log('CanvasEditor: slide exists:', !!slide);
          if (editingElement && editingElement.type === 'text') {
            console.log('CanvasEditor: Rendering TextEditor for text element:', editingElement.id);
            return (
              <TextEditor
                element={editingElement}
                stageRef={stageRef}
                containerSize={containerSize}
                slideWidth={slideWidth}
                slideHeight={slideHeight}
                baseScale={baseScale}
                zoom={zoom}
                onSave={(content) => handleTextEditSave(editingElementId, content)}
                onCancel={handleTextEditCancel}
                onUpdate={(updates) => handleElementUpdate(editingElementId, updates)}
              />
            );
          }
          console.log('CanvasEditor: Not rendering TextEditor - element not found or not text type');
          return null;
        })()}
      </div>
    </div>
  );
} 