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
  onSelect: () => void;
  onUpdate: (updates: any) => void;
  onDelete: () => void;
  onStartEdit: () => void;
  onEndEdit: () => void;
  slideWidth: number;
  slideHeight: number;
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
}: EditableTextElementProps) {
  const groupRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);
  const textRef = useRef<any>(null);
  const [forceRender, setForceRender] = useState(0);
  const isUpdatingRef = useRef(false);
  const isDraggingRef = useRef(false);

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

  const handleTransform = useCallback(() => {
    if (groupRef.current) {
      const node = groupRef.current;
      
      // Get the current transform values
      const currentScaleX = node.scaleX();
      const currentScaleY = node.scaleY();
      const currentRotation = node.rotation();
      const currentX = node.x();
      const currentY = node.y();

      // Calculate new dimensions based on scale
      const newWidth = Math.max(50, size.width * currentScaleX);
      const newHeight = Math.max(50, size.height * currentScaleY);

      // Update the element with new properties
      onUpdate({
        position: { x: currentX, y: currentY },
        size: { width: newWidth, height: newHeight },
        rotation: currentRotation,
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
  }, [onUpdate, size.width, size.height, id]);

  const handleDragEnd = useCallback(() => {
    if (groupRef.current && !isUpdatingRef.current) {
      const node = groupRef.current;
      const newPosition = {
        x: node.x(),
        y: node.y(),
      };
      
      onUpdate({
        position: newPosition,
      });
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
      onSelect();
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

  const hasContent = Boolean(content && content.trim().length > 0);
  const shouldShowPlaceholder = !hasContent && !isEditing;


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

  return (
    <React.Fragment>
      <Group
        ref={groupRef}
        x={position.x}
        y={position.y}
        rotation={rotation} // Use the rotation prop value
        draggable={isSelected && !isEditing}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransform}
        onTransform={() => {
          // Keep transformer responsive during transform interactions
          if (transformerRef.current) {
            transformerRef.current.getLayer()?.batchDraw();
          }
          // Update rotation indicator live
          updateRotationIndicator();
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
          width={size.width - 16}
          height={size.height - 16}
          text={shouldShowPlaceholder ? 'Click to edit' : (content || '')}
          fontSize={style.fontSize || 14}
          fontFamily={style.fontFamily || 'Arial, sans-serif'}
          fontStyle={getKonvaFontStyle()}
          textDecoration={style.textDecoration || 'none'}
          fill={shouldShowPlaceholder ? '#9ca3af' : (style.color || '#000000')}
          align={style.textAlign || 'left'}
          lineHeight={style.lineHeight || 1.2}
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
            const minWidth = 50;
            const minHeight = 50;
            if (newBox.width < minWidth || newBox.height < minHeight) {
              return oldBox;
            }
            return newBox;
          }}
          // Horizontal/vertical resize anchors; rotation via handle
          enabledAnchors={['middle-left', 'middle-right', 'top-center', 'bottom-center']}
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

