import React, { useRef, useEffect, useState, useCallback, useLayoutEffect } from 'react';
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
  onDragStartCapture?: (id: string, x: number, y: number) => void;
  onDragMoveCapture?: (id: string, x: number, y: number) => void;
  onDragEndCapture?: () => void;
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
  onDragStartCapture,
  onDragMoveCapture,
  onDragEndCapture,
}: EditableTextElementProps) {
  const groupRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);
  const textRef = useRef<any>(null);
  const [forceRender, setForceRender] = useState(0);
  const isUpdatingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const [isTransforming, setIsTransforming] = useState(false);
  const transformStartFontSizeRef = useRef<number>(style.fontSize || 14);
  // Keep around in case future logic needs hysteresis; currently unused
  // const lastBoxRef = useRef<{ w: number; h: number }>({ w: size.width, h: size.height });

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
    
  // Attach transformer to the group when selected (robust to immediate clicks after edit)
  useLayoutEffect(() => {
    if (!isSelected || !transformerRef.current || !groupRef.current) return;
    const t = transformerRef.current;
    const node = groupRef.current;
    const attach = () => {
      try {
        t.nodes([node]);
        t.getLayer()?.batchDraw();
      } catch (_) {}
    };
    attach();
    const raf = requestAnimationFrame(attach);
    const to = setTimeout(attach, 0);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(to);
    };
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

  // Expand height to avoid clipping if text overflows, but never shrink automatically
  useEffect(() => {
    if (!textRef.current || isEditing) return;
    try {
      const rect = textRef.current.getClientRect({ skipTransform: true });
      const neededHeight = Math.max(50, Math.ceil(rect.height) + 16);
      if (neededHeight - size.height > 1 && !isUpdatingRef.current) {
        isUpdatingRef.current = true;
        onUpdate({ size: { width: size.width, height: neededHeight } });
        setTimeout(() => { isUpdatingRef.current = false; }, 0);
      }
    } catch (_) {}
  }, [content, style.fontSize, style.fontFamily, style.fontStyle, style.fontWeight, style.lineHeight, style.textAlign, size.width, size.height, isEditing, onUpdate]);

  const handleTransform = useCallback(() => {
    if (!groupRef.current) return;
    const node = groupRef.current;

    const currentScaleX = node.scaleX();
    const currentScaleY = node.scaleY();
    const currentRotation = node.rotation();
    const currentX = node.x();
    const currentY = node.y();

    // Compute new width/height purely from scale; do not change font size/line height
    const { minWidth, minHeight } = getMinimumBoxSize();
    const newWidth = Math.max(minWidth, size.width * currentScaleX);
    const newHeight = Math.max(minHeight, size.height * currentScaleY);

    // If transforming from a corner, proportionally scale font size (decrease when shrinking, increase when expanding)
    let nextFontSize: number | undefined = undefined;
    const activeAnchor = transformerRef.current?.getActiveAnchor?.();
    const isCornerAnchor = activeAnchor && (
      activeAnchor === 'top-left' ||
      activeAnchor === 'top-right' ||
      activeAnchor === 'bottom-left' ||
      activeAnchor === 'bottom-right'
    );
    if (isCornerAnchor) {
      const uniformScale = Math.min(Math.abs(currentScaleX), Math.abs(currentScaleY));
      const baseFontSize = transformStartFontSizeRef.current || (style.fontSize || 14);
      const scaled = Math.round(baseFontSize * uniformScale);
      // Clamp to sensible range
      nextFontSize = Math.max(8, Math.min(256, scaled));
    }

    // Optional snapping
    let next = { x: currentX, y: currentY, width: newWidth, height: newHeight };
    if (onSnapRect) {
      try {
        const snapped = onSnapRect(id, next, { resizing: true });
        if (snapped) next = snapped as any;
      } catch (_) {}
    }

    // Apply new geometry only
    const update: any = {
      position: { x: next.x, y: next.y },
      size: { width: next.width, height: next.height },
      rotation: currentRotation,
    };
    if (nextFontSize !== undefined) {
      update.style = { ...style, fontSize: nextFontSize };
    }
    onUpdate(update);

    // Reset node scale so future transforms are relative to new box
    node.scaleX(1);
    node.scaleY(1);

    if (transformerRef.current && groupRef.current) {
      transformerRef.current.nodes([groupRef.current]);
      transformerRef.current.getLayer()?.batchDraw();
    }

    setRotationIndicator(prev => ({ ...prev, visible: false }));
  }, [onUpdate, size.width, size.height, id, onSnapRect, style]);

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
    if (onDragEndCapture) {
      onDragEndCapture();
    }
  }, [onUpdate, onDragEndCapture]);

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
    if (groupRef.current && onDragStartCapture) {
      const node = groupRef.current;
      onDragStartCapture(id, node.x(), node.y());
    }
  }, [onDragStartCapture, id]);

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
      if (onDragMoveCapture) {
        onDragMoveCapture(id, node.x(), node.y());
      }
    } catch (_) {}
  }, [onSnapRect, id, size.width, size.height, onLiveBoundsChange, onDragMoveCapture]);

  const handleTransformStart = useCallback(() => {
    // Capture baseline font size at the start of the transform gesture
    transformStartFontSizeRef.current = style.fontSize || 14;
  }, [style.fontSize]);

  // Placeholder handling for empty text (visible only when not editing)
  const hasContent = Boolean((content || '').trim().length > 0);
  const effectiveTextWidth = Math.max(1, size.width - 16);


  // Function to get the correct Konva fontStyle value
  const getKonvaFontStyle = () => {
    let fontStyle = '';
    
    // Add italic if needed
    if (style.fontStyle === 'italic') {
      fontStyle += 'italic ';
    }
    
    // Add weight if needed (normalize numeric weights >= 600 to bold)
    const weightRaw = style.fontWeight;
    const weightNum = parseInt(weightRaw as any, 10);
    const isBold = weightRaw === 'bold' || (!Number.isNaN(weightNum) && weightNum >= 600);
    fontStyle += isBold ? 'bold' : 'normal';
    
    // Return trimmed result
    return fontStyle.trim();
  };

  // Removed font scaling constraints; resizing only changes box size

  // Compute a dynamic minimum size so the text cannot disappear entirely
  const getMinimumBoxSize = useCallback(() => {
    // Derive a safer vertical minimum from current text style so text never becomes invisible
    const padding = 16; // matches x/y offsets used for Text
    const baseFontSize = style.fontSize || 14;
    const lineHeightMultiplier = style.lineHeight || 1.2;
    const singleLineHeight = Math.ceil(baseFontSize * lineHeightMultiplier);
    const minHeight = Math.max(50, singleLineHeight + padding);
    // Reasonable minimum width for a few characters plus padding
    const minWidth = Math.max(50, Math.ceil(baseFontSize * 2) + padding);
    return { minWidth, minHeight };
  }, [style.fontSize, style.lineHeight]);

  // Removed font-fit helpers: width/height scaling no longer adjusts text size

  return (
    <React.Fragment>
      <Group
        ref={groupRef}
        x={position.x}
        y={position.y}
        rotation={rotation} // Use the rotation prop value
        draggable={isSelected && !isEditing && !isTransforming}
        onDragStart={handleDragStart}
        onDragMove={handleDragMove}
        onDragEnd={handleDragEnd}
        onTransformEnd={() => { setIsTransforming(false); handleTransform(); }}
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
        onTransformStart={() => { setIsTransforming(true); transformStartFontSizeRef.current = style.fontSize || 14; }}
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
        
        {/* Text content - hidden when editing; show placeholder when empty */}
        <Text
          key={`${id}-${content}-${style.fontWeight}-${style.fontStyle}-${style.textDecoration}-${isEditing}-${forceRender}`}
          ref={textRef}
          x={8}
          y={8}
          width={effectiveTextWidth}
          height={size.height - 16}
          text={isEditing ? '' : (hasContent ? (content || '') : 'Click to edit')}
          fontSize={style.fontSize || 14}
          fontFamily={style.fontFamily || 'Arial, sans-serif'}
          fontStyle={getKonvaFontStyle()}
          textDecoration={style.textDecoration || 'none'}
          fill={hasContent ? (style.color || '#000000') : '#9ca3af'}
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
          onTransformStart={handleTransformStart}
          boundBoxFunc={(oldBox, newBox) => {
            const { minWidth, minHeight } = getMinimumBoxSize();
            // Clamp instead of rejecting to avoid occasional no-op when resizing horizontally
            const clamped = {
              ...newBox,
              width: Math.max(minWidth, newBox.width),
              height: Math.max(minHeight, newBox.height),
            };
            return clamped;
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

