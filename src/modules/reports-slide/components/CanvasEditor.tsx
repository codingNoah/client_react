import { useRef, useCallback, useEffect, useState } from 'react';
import { Stage, Layer, Rect, Group, Line, Image as KonvaImage } from 'react-konva';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';
// import { Grid } from './Grid';
import { TransformableElement } from './TransformableElement';
import { ElementToolbar } from './ElementToolbar';
import { useElementToolbarPosition } from '../hooks/useElementToolbarPosition';
import { useSnapManager } from '../hooks/useSnapManager';
import { EditableTextElement } from './EditableTextElement';
import { TextEditor } from './TextEditor';
import type { Slide, SlideElement as SlideElementType } from '../types/slideTypes';
import { v4 as uuidv4 } from 'uuid';
import { useReportsStore } from '../hooks/useReportsStore';
import { getDragData } from './dnd/payload';
import { contrastColor } from '../utils/lib/utils';
import ReiReportLockLogo from "@/assets/icons/rei_report_logo_lock.svg"


interface CanvasEditorProps {
  slide: Slide | undefined;
  selectedElementIds: string[];
  onElementSelect: (elementId: string | null) => void;
  onElementUpdate: (id: string, updates: Partial<SlideElementType>) => void;
  onElementDelete: (elementId: string) => void;
  zoom: number;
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
  const { setSelectedElements, selectedElementIds: selectedIds } = useReportsStore();
  const stageRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [baseScale, setBaseScale] = useState(1);
  // Locked watermark image
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);

  const [editingElementId, setEditingElementId] = useState<string | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  // Track a newly inserted text element that should be auto-removed if left empty
  const [pendingNewTextId, setPendingNewTextId] = useState<string | null>(null);
  const [marqueeStart, setMarqueeStart] = useState<{ x: number; y: number } | null>(null);
  const [marqueeRect, setMarqueeRect] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  // Avoid clearing selection due to the click that follows a marquee selection
  const suppressNextStageClickRef = useRef<boolean>(false);

  // Global shrink factor to reduce the displayed group size slightly
  // Tweak between 0.85 - 0.98 to control margins around the slide
  const DISPLAY_SHRINK = 0.90;

  // IMPORTANT: keep a fixed logical slide size (authoring size).
  // Do NOT change slideWidth/slideHeight when the container or panel changes.
  // Only the view transform (baseScale + zoom and Group centering) should change.
  const slideWidth = (slide?.size?.width ?? 1920);
  const slideHeight = (slide?.size?.height ?? 1080);
  // Snap manager for drag/resize snapping
  const snapRect = useSnapManager(slide?.elements, { x: 0, y: 0, width: slideWidth, height: slideHeight }, 6, 20);
  const [activeGuides, setActiveGuides] = useState<{ x?: number; y?: number } | null>(null);

  // Clear guides when selection changes
  useEffect(() => {
    setActiveGuides(null);
  }, [selectedElementIds.join(',')]);
  // Compute toolbar position for selected element (after we know slide dims)
  const selectedElement = slide?.elements.find(e => selectedElementIds.includes(e.id)) || null;
  const [overrideRect, setOverrideRect] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const toolbarPos = useElementToolbarPosition({
    element: selectedElement as any,
    overrideRect,
    stageRef,
    containerRef,
    containerSize,
    slideWidth,
    slideHeight,
    baseScale,
    zoom,
    alwaysAbove: true,
  });

  useEffect(() => {
    // Preload locked logo image once
    if (!logoImage) {
      const img = new window.Image();
      img.src = ReiReportLockLogo as unknown as string;
      img.onload = () => setLogoImage(img);
    }

    if (containerSize.width > 0 && containerSize.height > 0) {
      const stageWidth = containerSize.width;
      const stageHeight = containerSize.height;
      const padding = 24; // consistent breathing room
      const availW = Math.max(1, stageWidth - padding * 2);
      const availH = Math.max(1, stageHeight - padding * 2);
      const calculatedBaseScale = Math.min(availW / slideWidth, availH / slideHeight);
      const finalBaseScale = calculatedBaseScale * DISPLAY_SHRINK;

      const newStageSize = { width: stageWidth, height: stageHeight };
      setBaseScale(finalBaseScale);
      setStageSize(newStageSize);
      onStageSizeChange?.(newStageSize);
      onBaseScaleChange?.(finalBaseScale);

      const actualContentWidth = slideWidth * finalBaseScale * zoom;
      const actualContentHeight = slideHeight * finalBaseScale * zoom;
      const actualContentX = (stageWidth - actualContentWidth) / 2;
      const actualContentY = (stageHeight - actualContentHeight) / 2;

      onContentPositionChange?.({
        x: actualContentX,
        y: actualContentY,
        width: actualContentWidth,
        height: actualContentHeight,
      });
    }
  }, [containerSize.width, containerSize.height, slideWidth, slideHeight, zoom, onStageSizeChange, onBaseScaleChange, onContentPositionChange]);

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
      
      // Calculate compact initial text width sized for the placeholder "Click to edit"
      const placeholder = 'Click to edit';
      const baseFontSize = 36; // same as initial style below
      const estimatedCharWidth = baseFontSize * 0.6; // rough average glyph width
      const estimatedPlaceholderWidth = placeholder.length * estimatedCharWidth + 32; // + padding
      // Clamp to a compact range and cap relative to slide size
      const textWidth = Math.max(180, Math.min(estimatedPlaceholderWidth, Math.min(360, slideWidth * 0.25)));
      
      // Create a new text element with empty content (no placeholder left behind)
      const newTextElement: SlideElementType = {
        id: uuidv4(),
        type: 'text',
        position: { x: slideX, y: slideY },
        size: { width: textWidth, height: 44 },
        rotation: 0,
        zIndex: (slide?.elements.length || 0) + 1, // Use proper z-index
        locked: false,
        visible: true,
        content: '',
        style: {
          fontSize: 36,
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
      
      // Add the element and select it; remove if left empty when clicking away
      onAddElement(newTextElement);
      onTextInsertionModeChange(false);
      onElementSelect(newTextElement.id);
      setPendingNewTextId(newTextElement.id);
    } else {
      // Suppress the click right after a marquee selection (but not while inserting text)
      if (suppressNextStageClickRef.current) {
        suppressNextStageClickRef.current = false;
        return;
      }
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
        // If there is a pending new text element with no content, remove it
        if (pendingNewTextId && slide) {
          const pending = slide.elements.find(el => el.id === pendingNewTextId);
          if (pending && pending.type === 'text' && (!pending.content || pending.content.trim().length === 0)) {
            onElementDelete(pendingNewTextId);
          }
          setPendingNewTextId(null);
        }
        setSelectedElements([]);
        onElementSelect(null);
        // If we were editing, end edit and delete empty element, if any
        if (editingElementId) {
          console.log('CanvasEditor: Ending edit due to click outside');
          handleTextEditCancel();
        }
      }
    }
  }, [isTextInsertionMode, onElementSelect, onTextInsertionModeChange, containerSize, slideWidth, slideHeight, baseScale, zoom, theme, slide, onAddElement, editingElementId, pendingNewTextId, onElementDelete, setSelectedElements]);





  const handleElementSelect = useCallback((elementId: string, multi?: boolean) => {
    console.log('CanvasEditor: Element selected:', elementId);
    
    // If we're currently editing a different element, exit edit mode first
    if (editingElementId && editingElementId !== elementId) {
      console.log('CanvasEditor: Switching from editing element, exiting edit mode');
      setEditingElementId(null);
    }
    // If a pending new text element exists and is empty, remove it when selecting another element
    if (pendingNewTextId && slide && pendingNewTextId !== elementId) {
      const pending = slide.elements.find(el => el.id === pendingNewTextId);
      if (pending && pending.type === 'text' && (!pending.content || pending.content.trim().length === 0)) {
        onElementDelete(pendingNewTextId);
      }
      setPendingNewTextId(null);
    }
    
    if (multi) {
      const exists = selectedIds.includes(elementId);
      const next = exists ? selectedIds.filter(id => id !== elementId) : [...selectedIds, elementId];
      setSelectedElements(next);
    } else {
      setSelectedElements([elementId]);
    }
  }, [editingElementId, pendingNewTextId, slide, onElementDelete, selectedIds, setSelectedElements]);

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
    // Ensure selection is kept on edit start so transformer will be available when exiting edit
    onElementSelect(elementId);
    // If we start editing, clear the pending flag – save handler will delete if still empty
    if (pendingNewTextId === elementId) {
      setPendingNewTextId(null);
    }
  }, [onElementSelect]);

  const handleEndTextEdit = useCallback(() => {
    console.log('CanvasEditor: Ending text edit');
    if (editingElementId) {
      onElementSelect(editingElementId);
      suppressNextStageClickRef.current = true;
    }
    setEditingElementId(null);
  }, [editingElementId, onElementSelect]);

  const handleTextEditSave = useCallback((elementId: string, content: string) => {
    const trimmed = (content ?? '').trim();
    if (trimmed.length === 0) {
      // Remove empty text elements to avoid leftover placeholders
      onElementDelete(elementId);
    } else {
      onElementUpdate(elementId, { content: trimmed });
      // Ensure the element remains selected so it can be edited again
      if (!selectedElementIds.includes(elementId)) {
        onElementSelect(elementId);
      }
    }
    setEditingElementId(null);
    if (pendingNewTextId === elementId) {
      setPendingNewTextId(null);
    }
  }, [onElementDelete, onElementUpdate, onElementSelect, selectedElementIds, pendingNewTextId]);

  const handleTextEditCancel = useCallback(() => {
    // If the current editing element is empty, delete it
    if (editingElementId && slide) {
      const el = slide.elements.find(e => e.id === editingElementId);
      if (el && el.type === 'text') {
        const content = (el.content ?? '').trim();
        if (content.length === 0) {
          onElementDelete(editingElementId);
        } else {
          // Keep the element selected so transformer can re-attach immediately
          if (!selectedElementIds.includes(editingElementId)) {
            onElementSelect(editingElementId);
          }
        }
      }
    }
    setEditingElementId(null);
    if (pendingNewTextId === editingElementId) {
      setPendingNewTextId(null);
    }
  }, [editingElementId, slide, onElementDelete, pendingNewTextId]);

  // Report mouse position relative to slide content for rulers
  const handleStageMouseMove = useCallback((e: any) => {
    if (!onMouseMove) return;
    const stage = e.target.getStage();
    const stageRect = stage.container().getBoundingClientRect();
    const mouseX = e.evt.clientX - stageRect.left;
    const mouseY = e.evt.clientY - stageRect.top;
    const groupX = (containerSize.width - slideWidth * baseScale * zoom) / 2;
    const groupY = (containerSize.height - slideHeight * baseScale * zoom) / 2;
    const relX = mouseX - groupX;
    const relY = mouseY - groupY;
    onMouseMove({ x: relX, y: relY });
    if (marqueeStart) {
      const contentOffsetX = (containerSize.width - slideWidth * baseScale * zoom) / 2;
      const contentOffsetY = (containerSize.height - slideHeight * baseScale * zoom) / 2;
      const slideX = (mouseX - contentOffsetX) / (baseScale * zoom);
      const slideY = (mouseY - contentOffsetY) / (baseScale * zoom);
      const x = Math.min(slideX, marqueeStart.x);
      const y = Math.min(slideY, marqueeStart.y);
      const width = Math.abs(slideX - marqueeStart.x);
      const height = Math.abs(slideY - marqueeStart.y);
      setMarqueeRect({ x, y, width, height });
    }
  }, [onMouseMove, containerSize.width, containerSize.height, slideWidth, slideHeight, baseScale, zoom, marqueeStart]);

  const handleStageMouseDown = useCallback((e: any) => {
    const isBackground = e.target === e.target.getStage() || (e.target.hasName && e.target.hasName('slide-background'));
    if (!isBackground) return;
    const stage = e.target.getStage();
    const stageRect = stage.container().getBoundingClientRect();
    const mouseX = e.evt.clientX - stageRect.left;
    const mouseY = e.evt.clientY - stageRect.top;
    const contentOffsetX = (containerSize.width - slideWidth * baseScale * zoom) / 2;
    const contentOffsetY = (containerSize.height - slideHeight * baseScale * zoom) / 2;
    const slideX = (mouseX - contentOffsetX) / (baseScale * zoom);
    const slideY = (mouseY - contentOffsetY) / (baseScale * zoom);
    setMarqueeStart({ x: slideX, y: slideY });
    setMarqueeRect({ x: slideX, y: slideY, width: 0, height: 0 });
  }, [containerSize.width, containerSize.height, slideWidth, slideHeight, baseScale, zoom]);

  const handleStageMouseUp = useCallback(() => {
    if (!marqueeStart || !marqueeRect || !slide) return;
    const selected = slide.elements.filter(el => {
      const ex = el.position.x;
      const ey = el.position.y;
      const ew = el.size.width;
      const eh = el.size.height;
      const mx = marqueeRect.x;
      const my = marqueeRect.y;
      const mw = marqueeRect.width;
      const mh = marqueeRect.height;
      return ex < mx + mw && ex + ew > mx && ey < my + mh && ey + eh > my;
    }).map(el => el.id);
    setSelectedElements(selected);
    setMarqueeStart(null);
    setMarqueeRect(null);
    // Prevent the subsequent click from clearing selection
    suppressNextStageClickRef.current = true;
  }, [marqueeStart, marqueeRect, slide, setSelectedElements]);

  // Handle escape key to exit text insertion mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isTextInsertionMode) {
        onTextInsertionModeChange(false);
        }
        // If editing text, cancel editing
        if (editingElementId) {
          e.preventDefault();
          handleTextEditCancel();
        }
        // If a pending empty text exists, remove it on Escape
        if (pendingNewTextId && slide) {
          const pending = slide.elements.find(el => el.id === pendingNewTextId);
          if (pending && pending.type === 'text' && (!pending.content || pending.content.trim().length === 0)) {
            onElementDelete(pendingNewTextId);
          }
          setPendingNewTextId(null);
        }
      }

      // Robust delete: Delete or Backspace removes selected elements when not editing
      if ((e.key === 'Delete' || e.key === 'Backspace')) {
        // Do not delete while editing text or typing in any input/textarea/contentEditable
        const target = e.target as HTMLElement | null;
        const active = document.activeElement as HTMLElement | null;
        const isFormField = (node: HTMLElement | null) => !!node && (
          node.tagName === 'INPUT' ||
          node.tagName === 'TEXTAREA' ||
          (node as any).isContentEditable === true
        );
        if (editingElementId || isFormField(target) || isFormField(active)) {
          return;
        }
        if (selectedElementIds && selectedElementIds.length > 0) {
          e.preventDefault();
          // Delete all selected elements
          selectedElementIds.forEach(id => onElementDelete(id));
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isTextInsertionMode, onTextInsertionModeChange, editingElementId, selectedElementIds, onElementDelete, handleTextEditCancel]);

  // Close editor on any outside click (outside overlay),
  // but only delete pending empty text if click is also outside the stage
  useEffect(() => {
    const handleDocMouseDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      const overlay = overlayRef.current;
      const clickInsideOverlay = !!(overlay && target && overlay.contains(target));
      if (clickInsideOverlay) return;
      // Click is anywhere outside the overlay → close edit
      if (editingElementId) {
        handleTextEditCancel();
      }
      // Only delete pending empty text if click is also outside the stage (so clicks on text to edit don't remove it)
      const container = stageRef.current?.container?.();
      const clickInsideStage = !!(container && target && container.contains(target));
      if (!clickInsideStage) {
        if (pendingNewTextId && slide) {
          const pending = slide.elements.find(el => el.id === pendingNewTextId);
          if (pending && pending.type === 'text' && (!pending.content || pending.content.trim().length === 0)) {
            onElementDelete(pendingNewTextId);
          }
          setPendingNewTextId(null);
        }
      }
    };
    document.addEventListener('mousedown', handleDocMouseDown, true);
    return () => document.removeEventListener('mousedown', handleDocMouseDown, true);
  }, [editingElementId, pendingNewTextId, slide, onElementDelete, handleTextEditCancel]);

  if (!slide) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="text-muted-foreground">No slide selected</div>
      </div>
    );
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    try {
      const payload = getDragData(e);
      if (!payload) return;
      
      const stage = stageRef.current;
      const rect = stage.container().getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const offsetX = (containerSize.width - slideWidth * baseScale * zoom) / 2;
      const offsetY = (containerSize.height - slideHeight * baseScale * zoom) / 2;
      const slideX = (mouseX - offsetX) / (baseScale * zoom);
      const slideY = (mouseY - offsetY) / (baseScale * zoom);

      if (payload.kind === 'element' && payload.element?.type === 'text') {
        const norm = payload.element.defaultSize || { width: 0.35, height: 0.08 };
        const width = Math.max(50, norm.width * slideWidth);
        const height = Math.max(28, norm.height * slideHeight);
        const textStyle = payload.element.defaultStyle || {};
        const elPayload: any = payload.element as any;
        if (elPayload.isLabelValuePair) {
          // Compose two text elements (label + value) with consistent spacing
          const baseX = Math.max(0, Math.min(slideWidth - width, slideX - width / 2));
          const baseY = Math.max(0, Math.min(slideHeight - height, slideY - height / 2));
          const labelText = {
            id: `element-${Date.now()}-label`,
            type: 'text',
            position: { x: baseX, y: baseY },
            size: { width: width * 0.22, height },
            rotation: 0,
            zIndex: (slide?.elements.length || 0) + 1,
            locked: false,
            visible: true,
            content: `${elPayload.pairLabel}:`,
            hyperlink: elPayload.hyperlink || '',
            style: {
              fontSize: elPayload.labelStyle?.fontSize ?? 24,
              fontFamily: elPayload.labelStyle?.fontFamily ?? 'Inter',
              fontWeight: elPayload.labelStyle?.fontWeight ?? '600',
              fontStyle: 'normal',
              textDecoration: 'none',
              color: elPayload.labelStyle?.color ?? '#6b7280',
              textAlign: 'left' as const,
              lineHeight: elPayload.labelStyle?.lineHeight ?? 1.2,
              ...textStyle,
            },
          } as any;
          const gap = typeof elPayload.gap === 'number' ? elPayload.gap : 5;
          const valueText = {
            id: `element-${Date.now()}-value`,
            type: 'text',
            position: { x: baseX + (labelText.size.width + gap), y: baseY },
            size: { width: Math.max(100, width * 0.5), height },
            rotation: 0,
            zIndex: (slide?.elements.length || 0) + 2,
            locked: false,
            visible: true,
            content: String(elPayload.pairValue ?? ''),
            templateBinding: (elPayload.pairValueBinding as string | undefined) || undefined,
            hyperlink: elPayload.hyperlink || '',
            style: {
              fontSize: elPayload.valueStyle?.fontSize ?? 28,
              fontFamily: elPayload.valueStyle?.fontFamily ?? 'Inter',
              fontWeight: elPayload.valueStyle?.fontWeight ?? '700',
              fontStyle: 'normal',
              textDecoration: 'none',
              color: elPayload.valueStyle?.color ?? contrastColor(slide.background.type === 'color' ? slide.background.value : '#ffffff'),
              textAlign: 'left' as const,
              lineHeight: elPayload.valueStyle?.lineHeight ?? 1.2,
              ...textStyle,
            },
          } as any;
          onAddElement(labelText);
          onAddElement(valueText);
        } else {
          const binding: string | undefined = elPayload.binding;
          const placeholder: string | undefined = elPayload.placeholder;
          let contentValue = placeholder || '';
          if (binding) {
            const token = `{{${binding}}}`;
            if (placeholder && placeholder.includes(':')) {
              const label = placeholder.split(':')[0];
              contentValue = `${label}: ${token}`;
            } else if (!placeholder) {
              contentValue = token;
            }
          }
          const element = {
            id: `element-${Date.now()}`,
            type: 'text',
            position: {
              x: Math.max(0, Math.min(slideWidth - width, slideX - width / 2)),
              y: Math.max(0, Math.min(slideHeight - height, slideY - height / 2)),
            },
            size: { width, height },
            rotation: 0,
            zIndex: (slide?.elements.length || 0) + 1,
            locked: false,
            visible: true,
            content: contentValue,
            templateBinding: binding,
            hyperlink: elPayload.hyperlink || '',
            style: {
              fontSize: 30,
              fontFamily: 'Inter',
              fontWeight: 'bold',
              fontStyle: 'normal',
              textDecoration: 'none',
              color: contrastColor(slide.background.type === 'color' ? slide.background.value : '#ffffff'),
              textAlign: 'left' as const,
              lineHeight: 1.2,
              ...textStyle,
            },
          } as any;
          onAddElement(element);
        }
      } else if (payload.kind === 'element' && payload.element && payload.element.type === 'image') {
        const elPayload = payload.element as any;
        const norm = elPayload.defaultSize || { width: 0.4, height: 0.3 };
        const desiredWidth = Math.max(60, norm.width * slideWidth);
        const fallbackHeight = Math.max(60, norm.height * slideHeight);

        const makeAndAdd = (w: number, h: number) => {
          const clampedX = Math.max(0, Math.min(slideWidth - w, slideX - w / 2));
          const clampedY = Math.max(0, Math.min(slideHeight - h, slideY - h / 2));
          const element = {
            id: `element-${Date.now()}`,
            type: 'image',
            position: { x: clampedX, y: clampedY },
            size: { width: w, height: h },
            rotation: 0,
            zIndex: (slide?.elements.length || 0) + 1,
            locked: false,
            visible: true,
            // Start with whatever we have instantly to avoid the noticeable delay
            // Prefer preview data URL if present; fallback to redirect endpoint using s3Key; else raw src
            src: (elPayload.src && elPayload.src.startsWith('data:'))
              ? elPayload.src
              : (import.meta.env.VITE_PRESENTATIONS_API_BASE_URL && elPayload.s3Key
                  ? `${import.meta.env.VITE_PRESENTATIONS_API_BASE_URL}/redirect-file/${elPayload.s3Key}`
                  : (elPayload.src || '')),
            // Keep original sources to allow future refresh/export upgrades
            originalSrc: elPayload.src || '',
            s3Key: elPayload.s3Key || undefined,
            alt: elPayload.alt || 'Image',
            hyperlink: elPayload.hyperlink || '',
            // Include template binding if present (for property images with index-based binding)
            templateBinding: elPayload.templateBinding || undefined,
            style: { opacity: 1, brightness: 1, contrast: 1, saturation: 1, blur: 0, ...(elPayload.style || {}) },
          } as any;
          onAddElement(element);
        };

        const src = elPayload.src || '';
        const loadNaturalSize = (url: string) => new Promise<{ w: number; h: number }>((resolve, reject) => {
          const tryLoad = (withCors: boolean) => {
            const img = new window.Image();
            if (withCors && !url.startsWith('data:')) {
              try { img.crossOrigin = 'anonymous'; } catch {}
            }
            img.onload = () => {
              const w = img.naturalWidth || img.width;
              const h = img.naturalHeight || img.height;
              if (w > 0 && h > 0) resolve({ w, h }); else reject(new Error('zero-size'));
            };
            img.onerror = () => {
              if (withCors) tryLoad(false); else reject(new Error('load-failed'));
            };
            img.src = url;
          };
          tryLoad(true);
        });

        if (src) {
          loadNaturalSize(src)
            .then(({ w, h }) => {
              const aspect = w / Math.max(1, h);
              const width = desiredWidth;
              const height = Math.max(1, width / aspect);
              makeAndAdd(width, height);
            })
            .catch(() => {
              // Fallback to provided default ratio
              makeAndAdd(desiredWidth, fallbackHeight);
            });
        } else {
          makeAndAdd(desiredWidth, fallbackHeight);
        }
      }
    } catch (_) {}
  };

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-gray-50 dark:bg-gray-800">
      <div 
        ref={containerRef} 
        className="relative flex flex-1 items-center justify-center"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        

        <Stage
          ref={stageRef}
          width={containerSize.width}
          height={containerSize.height}
          onClick={handleStageClick}
          onMouseDown={handleStageMouseDown}
          onMouseMove={handleStageMouseMove}
          onMouseUp={handleStageMouseUp}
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
              {/* Active snap guides */}
              {activeGuides?.x !== undefined && (
                <Line points={[activeGuides.x, 0, activeGuides.x, slideHeight]} stroke="#3B82F6" dash={[4, 4]} strokeWidth={1} listening={false} />
              )}
              {activeGuides?.y !== undefined && (
                <Line points={[0, activeGuides.y, slideWidth, activeGuides.y]} stroke="#3B82F6" dash={[4, 4]} strokeWidth={1} listening={false} />
              )}
              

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
                        isSelected={selectedIds.includes(element.id)}
                        isEditing={editingElementId === element.id}
                        onSelect={(evt) => handleElementSelect(element.id, !!(evt?.evt?.shiftKey || evt?.evt?.ctrlKey))}
                        onUpdate={(updates) => handleElementUpdate(element.id, updates)}
                        onDelete={() => handleElementDelete(element.id)}
                        onStartEdit={() => handleStartTextEdit(element.id)}
                        onEndEdit={() => handleEndTextEdit()}
                        slideWidth={slideWidth}
                        slideHeight={slideHeight}
                        onLiveBoundsChange={(r) => setOverrideRect(r)}
                        onSnapRect={(id, rect, opts) => {
                          const res = snapRect(id, rect, opts);
                          if (opts) {
                            if (res.guideX !== undefined || res.guideY !== undefined) {
                              setActiveGuides({ x: res.guideX, y: res.guideY });
                            } else {
                              setActiveGuides(null);
                            }
                          } else {
                            setActiveGuides(null);
                          }
                          return res;
                        }}
                        onDragStartCapture={(id: string, x: number, y: number)=>{
                          if (!slide) return;
                          const ids = selectedIds.includes(id) ? selectedIds : [id];
                          (window as any).__multiDragBaseline = ids.reduce((acc: Record<string,{x:number;y:number}>, eid) => {
                            const el = slide.elements.find(e => e.id===eid);
                            if (el) acc[eid] = { x: el.position.x, y: el.position.y };
                            return acc;
                          }, {});
                          (window as any).__multiDragOrigin = { x, y };
                          setSelectedElements(ids);
                        }}
                        onDragMoveCapture={(id: string, x: number, y: number)=>{
                          const baseline = (window as any).__multiDragBaseline;
                          const origin = (window as any).__multiDragOrigin;
                          if (!baseline || !origin || !slide) return;
                          const dx = x - origin.x;
                          const dy = y - origin.y;
                          selectedIds.forEach((eid: string) => {
                            if (eid === id) return;
                            const base = baseline[eid];
                            if (!base) return;
                            onElementUpdate(eid, { position: { x: base.x + dx, y: base.y + dy } as any });
                          });
                        }}
                        onDragEndCapture={()=>{
                          (window as any).__multiDragBaseline = undefined;
                          (window as any).__multiDragOrigin = undefined;
                        }}
                       />
                    );
                  }
                  
                  // For other elements, use TransformableElement
                  return (
                    <TransformableElement
                      key={element.id}
                      element={element}
                      isSelected={selectedIds.includes(element.id)}
                      onSelect={(evt) => handleElementSelect(element.id, !!(evt?.evt?.shiftKey || evt?.evt?.ctrlKey))}
                      onUpdate={(updates) => handleElementUpdate(element.id, updates)}
                      onDelete={() => handleElementDelete(element.id)}
                      slideWidth={slideWidth}
                      slideHeight={slideHeight}
                      onLiveBoundsChange={(r) => setOverrideRect(r)}
                      onSnapRect={(id, rect, opts) => {
                        const res = snapRect(id, rect, opts);
                        if (opts) {
                          if (res.guideX !== undefined || res.guideY !== undefined) {
                            setActiveGuides({ x: res.guideX, y: res.guideY });
                          } else {
                            setActiveGuides(null);
                          }
                        } else {
                          setActiveGuides(null);
                        }
                        return res;
                      }}
                      onDragStartCapture={(id: string, x: number, y: number)=>{
                        if (!slide) return;
                        const ids = selectedIds.includes(id) ? selectedIds : [id];
                        (window as any).__multiDragBaseline = ids.reduce((acc: Record<string,{x:number;y:number}>, eid) => {
                          const el = slide.elements.find(e => e.id===eid);
                          if (el) acc[eid] = { x: el.position.x, y: el.position.y };
                          return acc;
                        }, {});
                        (window as any).__multiDragOrigin = { x, y };
                        setSelectedElements(ids);
                      }}
                      onDragMoveCapture={(id: string, x: number, y: number)=>{
                        const baseline = (window as any).__multiDragBaseline;
                        const origin = (window as any).__multiDragOrigin;
                        if (!baseline || !origin || !slide) return;
                        const dx = x - origin.x;
                        const dy = y - origin.y;
                        selectedIds.forEach((eid: string) => {
                          if (eid === id) return;
                          const base = baseline[eid];
                          if (!base) return;
                          onElementUpdate(eid, { position: { x: base.x + dx, y: base.y + dy } as any });
                        });
                      }}
                      onDragEndCapture={()=>{
                        (window as any).__multiDragBaseline = undefined;
                        (window as any).__multiDragOrigin = undefined;
                      }}
                    />
                  );
                })}
              {marqueeRect && (
                <Rect
                  x={marqueeRect.x}
                  y={marqueeRect.y}
                  width={marqueeRect.width}
                  height={marqueeRect.height}
                  fill="rgba(59,130,246,0.1)"
                  stroke="#3B82F6"
                  strokeWidth={1}
                  dash={[4, 4]}
                  listening={false}
                />
              )}
            </Group>
          </Layer>
          {/* Top overlay layer for locked logo (non-interactive, always above) */}
          <Layer listening={false}>
            {logoImage && (() => {
              // Anchor to slide group's bottom-right corner and scale with content
              const scale = baseScale * zoom;
              const groupX = (containerSize.width - slideWidth * scale) / 2;
              const groupY = (containerSize.height - slideHeight * scale) / 2;
              const aspect = logoImage.width / Math.max(1, logoImage.height);
              const logicalWidth = slideWidth * 0.2; // 20% of slide width
              const logicalHeight = logicalWidth / aspect;
              const pxW = logicalWidth * scale;
              const pxH = logicalHeight * scale;
              const margin = 12; // px
              const x = groupX + slideWidth * scale - pxW - margin;
              const y = groupY + slideHeight * scale - pxH - margin;
              return (
                <KonvaImage
                  image={logoImage}
                  x={x}
                  y={y}
                  width={pxW}
                  height={pxH}
                  opacity={1}
                  listening={false}
                />
              );
            })()}
          </Layer>
        </Stage>

        <div className="absolute bottom-4 right-4 rounded-md bg-black/50 px-2 py-1 text-xs text-white">
          {Math.round(zoom * 100)}%
        </div>


        


        {/* Element toolbar overlay */}
        {selectedElement && (
          toolbarPos.isPortaled ? (
            <div
              className="pointer-events-none fixed z-[70] -translate-x-1/2"
              style={{ left: `${toolbarPos.left}px`, top: `${toolbarPos.top}px` }}
            >
              <ElementToolbar
                element={selectedElement}
                onUpdate={(updates) => handleElementUpdate(selectedElement.id, updates as any)}
                onDuplicate={() => onAddElement({ ...selectedElement, id: uuidv4(), position: { x: selectedElement.position.x + 20, y: selectedElement.position.y + 20 } } as any)}
                onDelete={() => handleElementDelete(selectedElement.id)}
                onLockToggle={() => handleElementUpdate(selectedElement.id, { locked: !selectedElement.locked })}
              />
            </div>
          ) : (
            <div
              className="pointer-events-none absolute z-[60] -translate-x-1/2"
              style={{ left: `${toolbarPos.left}px`, top: `${toolbarPos.top}px` }}
            >
              <ElementToolbar
                element={selectedElement}
                onUpdate={(updates) => handleElementUpdate(selectedElement.id, updates as any)}
                onDuplicate={() => onAddElement({ ...selectedElement, id: uuidv4(), position: { x: selectedElement.position.x + 20, y: selectedElement.position.y + 20 } } as any)}
                onDelete={() => handleElementDelete(selectedElement.id)}
                onLockToggle={() => handleElementUpdate(selectedElement.id, { locked: !selectedElement.locked })}
              />
            </div>
          )
        )}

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
                onEditorElementChange={(el)=>{ overlayRef.current = el; }}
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