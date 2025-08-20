import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Group, Rect, Text, Transformer, Label, Tag } from 'react-konva';
 

interface EditableTextElementProps {
  id: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  content: string;
  rotation: number;
  style: {
    fontSize: number;
    fontFamily: string;
    fontWeight: string;
    color: string;
    textAlign: string;
    lineHeight: number;
    fontStyle: string;
    textDecoration: string;
  };
  isSelected: boolean;
  isEditing: boolean;
  onSelect: (e?: any) => void;
  onUpdate: (updates: any) => void;
  onDelete: () => void;
  onStartEdit: () => void;
  onEndEdit: () => void;
  slideWidth: number;
  slideHeight: number;
  onLiveBoundsChange?: (rect: { x: number; y: number; width: number; height: number }) => void;
  onSnapRect?: (id: string, rect: { x: number; y: number; width: number; height: number }, opts?: { resizing?: boolean }) => { x: number; y: number; width: number; height: number } | undefined;
}

export function EditableTextElement({
  id,
  position,
  size,
  content,
  rotation,
  style,
  isSelected,
  isEditing,
  onSelect,
  onUpdate,
  onDelete: _onDelete,
  onStartEdit,
  onEndEdit: _onEndEdit,
  slideWidth: _slideWidth,
  slideHeight: _slideHeight,
  onLiveBoundsChange,
  onSnapRect,
}: EditableTextElementProps) {
  const groupRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);
  const textRef = useRef<any>(null);
  const [forceRender, setForceRender] = useState(0);
  const isUpdatingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const baseFontSizeRef = useRef<number>(style.fontSize || 14);
  const lastBoxRef = useRef<{ w: number; h: number }>({ w: size.width, h: size.height });

  // Rotation indicator state
  const ROTATION_ANCHOR_OFFSET = 24; // keep in sync with Transformer prop
  const [rotationIndicator, setRotationIndicator] = useState<{ visible: boolean; x: number; y: number; angle: number }>({
    visible: false,
    x: 0,
    y: 0,
    angle: 0,
  });

  const updateRotationIndicator = useCallback(() => {
    if (!groupRef.current) return;
    const node = groupRef.current;

    // Compute position slightly beyond the rotation handle along the top-center normal
    const localPoint = {
      x: (size.width || 0) / 2,
      y: -(ROTATION_ANCHOR_OFFSET + 18),
    };

    const absolute = node.getAbsoluteTransform().point(localPoint);
    const parent = node.getParent();
    // Convert absolute point back into parent's coordinate space for sibling rendering
    const parentPoint = parent
      ? parent.getAbsoluteTransform().copy().invert().point(absolute)
      : absolute;

    const rawAngle = node.rotation();
    const normAngle = ((rawAngle % 360) + 360) % 360; // 0..360

    setRotationIndicator({
      visible: true,
      x: parentPoint.x,
      y: parentPoint.y,
      angle: normAngle,
    });
  }, [size.width]);

  // Reduce noisy logging
    
  // Attach transformer to the group when selected
  useEffect(() => {
    if (isSelected && transformerRef.current && groupRef.current) {
      console.log('Attaching transformer to group for element:', id);
          transformerRef.current.nodes([groupRef.current]);
      transformerRef.current.getLayer().batchDraw();
    }
  }, [isSelected, id]);

  // Update Group rotation when element rotation changes
  useEffect(() => {
    if (groupRef.current) {
      // Apply the current rotation to the Group
      groupRef.current.rotation(rotation);
      groupRef.current.getLayer().batchDraw();
    }
  }, [rotation]);

  // Update Group position when element position changes
  useEffect(() => {
    if (groupRef.current) {
      // Apply the current position to the Group
      groupRef.current.x(position.x);
      groupRef.current.y(position.y);
      groupRef.current.getLayer().batchDraw();
    }
  }, [position.x, position.y]);

  // Update Transformer when rotation changes to ensure resizer follows
  useEffect(() => {
    if (transformerRef.current && groupRef.current && isSelected) {
      // Force the transformer to update its bounds and rotation
      transformerRef.current.nodes([groupRef.current]);
      transformerRef.current.getLayer().batchDraw();
    }
  }, [rotation, isSelected]);

  // Keep transformer in sync when bound geometry changes via props while selected
  useEffect(() => {
    if (transformerRef.current && groupRef.current && isSelected) {
      transformerRef.current.nodes([groupRef.current]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [size.width, size.height, position.x, position.y, isSelected]);

  // Force re-render when position changes to ensure text moves with group
  useEffect(() => {
    setForceRender(prev => prev + 1);
  }, [position.x, position.y]);

  // Force re-render when style changes to ensure text styling updates are visible
  useEffect(() => {
    setForceRender(prev => prev + 1);
  }, [style.fontWeight, style.fontStyle, style.textDecoration, style.fontSize, style.fontFamily, style.color]);

  // Remove the problematic font update effect that was breaking the resizer

  // Ensure toolbar has correct bounds immediately on mount/selection/geometry changes
  useEffect(() => {
    if (!onLiveBoundsChange || !groupRef.current) return;
    if (!isSelected) return;
    const node = groupRef.current;
    // Defer to next frame to ensure Konva layout/transformer attachment is complete
    const id = requestAnimationFrame(() => {
      try {
        const parent = node.getParent();
        const rect = node.getClientRect({ relativeTo: parent });
        onLiveBoundsChange({ x: rect.x, y: rect.y, width: rect.width, height: rect.height });
      } catch (_) {}
    });
    return () => cancelAnimationFrame(id);
  }, [onLiveBoundsChange, isSelected, position.x, position.y, size.width, size.height, rotation]);

  // Ensure container fits rendered text after font/width/content changes (prevents clipping)
  useEffect(() => {
    if (!textRef.current || isEditing) return;
    try {
      const rect = textRef.current.getClientRect({ skipTransform: true });
      const desiredHeight = Math.max(50, Math.ceil(rect.height) + 16);
      const heightChanged = Math.abs(desiredHeight - size.height) > 1;
      if (heightChanged && !isUpdatingRef.current) {
        isUpdatingRef.current = true;
        onUpdate({
          size: {
            width: size.width,
            height: desiredHeight,
          },
        });
        setTimeout(() => {
          isUpdatingRef.current = false;
        }, 0);
      }
    } catch (_) {
      // ignore measurement errors
    }
  }, [content, style.fontSize, style.fontFamily, style.fontStyle, style.fontWeight, style.lineHeight, style.textDecoration, style.textAlign, size.width, size.height, isEditing, onUpdate]);

  const handleTransform = useCallback(() => {
    if (groupRef.current) {
      const node = groupRef.current;
      
      // Get the current transform values
      const currentScaleX = node.scaleX();
      const currentScaleY = node.scaleY();
      const currentRotation = node.rotation();
      const currentX = node.x();
      const currentY = node.y();

      // Calculate new dimensions based on scale and scale font with smoothing
      const isExpanding = currentScaleX > 1 || currentScaleY > 1;
      const baseLineHeight = style.lineHeight || 1.2;

      // Smoothed scale: ease changes and clamp to avoid big jumps
      const rawUniformExpand = Math.max(currentScaleX, currentScaleY);
      const smooth = (s: number) => 1 + (s - 1) * 0.5; // 50% responsiveness
      const uniformExpand = smooth(rawUniformExpand);
      // shrink is handled via wrap-first measurement; no explicit uniformShrink needed

      // Track baseline font size from when the interaction started
      if (!isUpdatingRef.current) {
        baseFontSizeRef.current = style.fontSize || 14;
      }
      let scaledFontSize = Math.round(baseFontSizeRef.current);
      let scaledLineHeight = baseLineHeight;

      // Propose new box
      const proposedWidth = size.width * currentScaleX;
      const proposedHeight = size.height * currentScaleY;
      const newWidth = Math.max(20, proposedWidth);
      const newHeight = Math.max(20, proposedHeight);

      // Hysteresis: avoid tiny oscillations causing jumps
      const last = lastBoxRef.current;
      const widthDelta = Math.abs(newWidth - last.w);
      const heightDelta = Math.abs(newHeight - last.h);
      const changedEnough = widthDelta > 0.5 || heightDelta > 0.5;

      if (changedEnough) {
        // Grow only to fit available space; shrink proportionally with smoothing
        if (isExpanding) {
          const targetFont = Math.min(MAX_FONT_SIZE, Math.round(baseFontSizeRef.current * uniformExpand));
          const fitted = fitFontToBox(newWidth, newHeight, Math.round(baseFontSizeRef.current), targetFont);
          scaledFontSize = Math.max(Math.round(baseFontSizeRef.current), Math.round(fitted));
        } else {
          // Wrap first: check if current base font fits when text reflows
          const padding = 16;
          const fitsAtBase = measureTextHeightForFont(baseFontSizeRef.current, Math.max(1, newWidth - padding)) <= Math.max(1, newHeight - padding);
          if (fitsAtBase) {
            scaledFontSize = baseFontSizeRef.current;
          } else {
            // If it still overflows after wrapping, shrink to the largest size that fits
            const fitted = fitFontToBox(newWidth, newHeight, MIN_FONT_SIZE, Math.round(baseFontSizeRef.current));
            scaledFontSize = Math.max(MIN_FONT_SIZE, Math.round(fitted));
          }
        }
        lastBoxRef.current = { w: newWidth, h: newHeight };
      }

      // Snap proposed rect
      let next = { x: currentX, y: currentY, width: newWidth, height: newHeight };
      if (onSnapRect) {
        try {
          const snapped = onSnapRect(id, next, { resizing: true });
          if (snapped) next = snapped as any;
        } catch (_) {}
      }
      // Update the element with new properties
      onUpdate({
        position: { x: next.x, y: next.y },
        size: { width: next.width, height: next.height },
        rotation: currentRotation,
        style: {
          ...style,
          fontSize: scaledFontSize,
          lineHeight: scaledLineHeight,
        },
      });

      // Reset scale only, keep position and rotation
      node.scaleX(1);
      node.scaleY(1);

      // Immediately refresh transformer to reflect new bounds post-scale reset
      if (transformerRef.current && groupRef.current) {
        transformerRef.current.nodes([groupRef.current]);
        transformerRef.current.getLayer()?.batchDraw();
      }

      // Hide rotation indicator after finishing transform
      setRotationIndicator(prev => ({ ...prev, visible: false }));
    }
  }, [onUpdate, size.width, size.height, id, style]);

  const handleDragEnd = useCallback(() => {
    if (groupRef.current && !isUpdatingRef.current) {
      const node = groupRef.current;
      let next = { x: node.x(), y: node.y(), width: size.width, height: size.height };
      if (onSnapRect) {
        try {
          const snapped = onSnapRect(id, next);
          if (snapped) next = snapped as any;
        } catch (_) {}
      }
      onUpdate({ position: { x: next.x, y: next.y } });
    }
    
    // Keep drag state for a short time to prevent click events
    setTimeout(() => {
      isDraggingRef.current = false;
    }, 100);
  }, [onUpdate]);

  const handleClick = useCallback((e: any) => {
    // If a drag just happened, ignore the click
    if (isDraggingRef.current) return;
    e.evt.preventDefault();
    e.evt.stopPropagation();
    if (!isSelected) {
      onSelect(e);
    } else if (!isEditing) {
      // Already selected: single click enters edit mode
      onStartEdit();
    }
  }, [isSelected, isEditing, onSelect, onStartEdit]);

  const handleDblClick = useCallback((e: any) => {
    // double-click: enter edit mode
    e.evt.preventDefault();
    e.evt.stopPropagation();
    if (!isEditing) {
      if (!isSelected) {
        onSelect();
        setTimeout(() => onStartEdit(), 0);
      } else {
        onStartEdit();
      }
    }
  }, [isEditing, isSelected, onSelect, onStartEdit]);

  const handleDragStart = useCallback(() => {
    isDraggingRef.current = true;
  }, []);

  const handleDragMove = useCallback(() => {
    if (!groupRef.current) return;
    try {
      const node = groupRef.current;
      // Trigger snapping during drag so guides show for text elements
      if (onSnapRect) {
        onSnapRect(id, { x: node.x(), y: node.y(), width: size.width, height: size.height }, {});
      }
      // Keep toolbar position in sync too
      if (onLiveBoundsChange) {
        const parent = node.getParent();
        const rect = node.getClientRect({ relativeTo: parent });
        onLiveBoundsChange({ x: rect.x, y: rect.y, width: rect.width, height: rect.height });
      }
    } catch (_) {}
  }, [onSnapRect, id, size.width, size.height, onLiveBoundsChange]);

  const hasContent = Boolean(content && content.trim().length > 0);
  const shouldShowPlaceholder = !hasContent && !isEditing;
  // Ensure a compact visual width for placeholder-only state by limiting text width usage
  const effectiveTextWidth = Math.max(120, Math.min(size.width - 16, 360));


  // Function to get the correct Konva fontStyle value
  const getKonvaFontStyle = () => {
    let fontStyle = '';
    
    // Add italic if needed
    if (style.fontStyle === 'italic') {
      fontStyle += 'italic ';
    }
    
    // Add weight if needed
    if (style.fontWeight === 'bold') {
      fontStyle += 'bold';
    } else {
      fontStyle += 'normal';
    }
    
    // Return trimmed result
    return fontStyle.trim();
  };

  // Font scaling constraints
  const MIN_FONT_SIZE = 8;
  const MAX_FONT_SIZE = 256;

  // Compute a dynamic minimum size so the text cannot disappear entirely
  const getMinimumBoxSize = useCallback(() => {
    const padding = 16; // matches x/y offsets used for Text
    const lineHeightMultiplier = style.lineHeight || 1.2;
    const baseFontSize = style.fontSize || 14;
    const singleLineHeight = Math.ceil(baseFontSize * lineHeightMultiplier);
    const minHeight = Math.max(50, singleLineHeight + padding);
    // Ensure at least a reasonable width for a few characters plus padding
    const minWidth = Math.max(50, Math.ceil(baseFontSize * 2) + padding);
    return { minWidth, minHeight };
  }, [style.fontSize, style.lineHeight]);

  // Measure text height for a given font size within a given width
  const measureTextHeightForFont = useCallback((fontSize: number, width: number) => {
    if (!textRef.current) return 0;
    try {
      const temp = textRef.current.clone({
        fontSize,
        width,
        lineHeight: style.lineHeight || 1.2,
        opacity: 0,
        listening: false,
      });
      const rect = temp.getClientRect({ skipTransform: true });
      temp.destroy();
      return rect.height;
    } catch (_) {
      return 0;
    }
  }, [style.lineHeight]);

  // Find the largest font size in [startFont, targetFont] that fits the box (binary search)
  const fitFontToBox = useCallback((newWidth: number, newHeight: number, startFont: number, targetFont: number) => {
    const padding = 16;
    const widthAvail = Math.max(1, newWidth - padding);
    const heightAvail = Math.max(1, newHeight - padding);
    let low = Math.max(MIN_FONT_SIZE, startFont);
    let high = Math.max(low, Math.min(MAX_FONT_SIZE, targetFont));
    let best = low;
    for (let i = 0; i < 6; i += 1) {
      const mid = (low + high) / 2;
      const h = measureTextHeightForFont(mid, widthAvail);
      if (h <= heightAvail) {
        best = mid;
        low = mid + 0.5;
      } else {
        high = mid - 0.5;
      }
    }
    return best;
  }, [measureTextHeightForFont]);

  return (
    <React.Fragment>
      <Group
        ref={groupRef}
        x={position.x}
        y={position.y}
        rotation={rotation} // Use the rotation prop value
        draggable={isSelected && !isEditing}
        onDragStart={handleDragStart}
        onDragMove={handleDragMove}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransform}
        onTransform={() => {
          // Keep transformer responsive during transform interactions
          if (transformerRef.current) {
            transformerRef.current.getLayer()?.batchDraw();
          }
          // Update rotation indicator live
          updateRotationIndicator();
          // Report live bounds for toolbar positioning
          try {
            if (onLiveBoundsChange && groupRef.current) {
              const parent = groupRef.current.getParent();
              const rect = groupRef.current.getClientRect({ relativeTo: parent });
              onLiveBoundsChange({ x: rect.x, y: rect.y, width: rect.width, height: rect.height });
            }
          } catch (_) {}
          // Trigger snapping pass for guides during transform
          try {
            if (onSnapRect && groupRef.current) {
              const node = groupRef.current;
              const next = { x: node.x(), y: node.y(), width: size.width, height: size.height };
              onSnapRect(id, next, { resizing: true });
            }
          } catch (_) {}
        }}
        // Remove transform="" as it interferes with proper transform handling
        id={`text-group-${id}`}
      >
        {/* Text background */}
        <Rect
          x={0}
          y={0}
          width={size.width}
          height={size.height}
          fill="transparent"
          stroke="transparent"
          strokeWidth={0}
          cornerRadius={4}
          listening={!isEditing}
          perfectDrawEnabled={true}
        />
        
        {/* Text content - completely hidden when editing */}
        <Text
          key={`${id}-${content}-${style.fontWeight}-${style.fontStyle}-${style.textDecoration}-${isEditing}-${forceRender}`}
          ref={textRef}
          x={8}
          y={8}
          width={effectiveTextWidth}
          height={size.height - 16}
          text={shouldShowPlaceholder ? 'Click to edit' : (content || '')}
          fontSize={style.fontSize || 14}
          fontFamily={style.fontFamily || 'Arial, sans-serif'}
          fontStyle={getKonvaFontStyle()}
          textDecoration={style.textDecoration || 'none'}
          fill={shouldShowPlaceholder ? '#9ca3af' : (style.color || '#000000')}
          align={style.textAlign || 'left'}
          lineHeight={style.lineHeight || 1.2}
          wrap="word"
          ellipsis={false}
          listening={!isEditing}
          perfectDrawEnabled={true}
          opacity={isEditing ? 0 : 1} // Completely invisible when editing
          cursor={isEditing ? 'text' : 'pointer'}
          onClick={handleClick}
          onTap={handleClick}
          onDblClick={handleDblClick}
          onDblTap={handleDblClick}
        />
      </Group>
      
      {/* Transformer (Resizer) */}
      {isSelected && (
        <Transformer
          ref={transformerRef}
          boundBoxFunc={(oldBox, newBox) => {
            const { minWidth, minHeight } = getMinimumBoxSize();
            if (newBox.width < minWidth || newBox.height < minHeight) {
              return oldBox;
            }
            return newBox;
          }}
          // Horizontal/vertical resize anchors; rotation via handle
          enabledAnchors={['middle-left', 'middle-right', 'top-center', 'bottom-center', 'top-left', 'top-right', 'bottom-left', 'bottom-right']}
          rotateEnabled={true}
          rotationSnaps={[0, 90, 180, 270]}
          rotationSnapTolerance={5}
          rotationAnchorOffset={ROTATION_ANCHOR_OFFSET}
          anchorSize={8}
          anchorStroke="#3B82F6"
          anchorFill="#ffffff"
          anchorStrokeWidth={2}
          anchorCornerRadius={2}
          keepRatio={false}
          flipEnabled={false}
        />
      )}

      {/* Rotation angle indicator */}
      {rotationIndicator.visible && isSelected && !isEditing && (
        <Label x={rotationIndicator.x} y={rotationIndicator.y} listening={false}>
          <Tag
            fill="#111827"
            stroke="#3B82F6"
            strokeWidth={1}
            cornerRadius={4}
            shadowColor="rgba(0,0,0,0.2)"
            shadowBlur={4}
            shadowOffset={{ x: 0, y: 2 }}
          />
          <Text
            text={`${rotationIndicator.angle.toFixed(1)}°`}
            fill="#ffffff"
            fontSize={12}
            padding={6}
          />
        </Label>
      )}
    </React.Fragment>
  );
}

