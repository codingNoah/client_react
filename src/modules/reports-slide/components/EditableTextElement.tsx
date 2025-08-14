import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Group, Rect, Text, Transformer } from 'react-konva';
import { useTheme } from '@/components/theme-provider';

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
  onDelete,
  onStartEdit,
  onEndEdit,
  slideWidth,
  slideHeight,
}: EditableTextElementProps) {
  const theme = useTheme();
  const groupRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);
  const textRef = useRef<any>(null);
  const [forceRender, setForceRender] = useState(0);
  const isUpdatingRef = useRef(false);
  const isDraggingRef = useRef(false);

  // Debug when component receives new props
  useEffect(() => {
    console.log('EditableTextElement received new props:', { 
      id, 
      style: { 
        fontWeight: style.fontWeight, 
        fontStyle: style.fontStyle, 
        textDecoration: style.textDecoration 
      },
      content,
    isSelected,
      isEditing
    });
  }, [id, style.fontWeight, style.fontStyle, style.textDecoration, content, isSelected, isEditing]);

  // Debug when the entire element object changes (from Redux store)
  useEffect(() => {
    console.log('EditableTextElement element object changed:', { 
      id, 
      fullStyle: style,
      content,
    position,
    size,
      rotation
  });
  }, [id, style, content, position, size, rotation]);

  // Debug when selection state changes
  useEffect(() => {
    console.log(`EditableTextElement ${id}: Selection state changed to:`, isSelected);
  }, [isSelected, id]);
    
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

  // Force re-render when position changes to ensure text moves with group
  useEffect(() => {
    setForceRender(prev => prev + 1);
  }, [position.x, position.y]);

  // Force re-render when style changes to ensure text styling updates are visible
  useEffect(() => {
    setForceRender(prev => prev + 1);
  }, [style.fontWeight, style.fontStyle, style.textDecoration, style.fontSize, style.fontFamily, style.color]);

  // Debug style changes
  useEffect(() => {
    console.log('EditableTextElement style updated:', { 
      id, 
      fontWeight: style.fontWeight, 
      fontStyle: style.fontStyle, 
      textDecoration: style.textDecoration 
    });
  }, [id, style.fontWeight, style.fontStyle, style.textDecoration]);

  // Debug Konva Text fontWeight values
  useEffect(() => {
    console.log('Konva Text fontWeight debug:', { 
      id,
      styleFontWeight: style.fontWeight, 
      computedFontWeight: style.fontWeight || 'normal',
      isEditing 
    });
  }, [id, style.fontWeight, isEditing]);

  // Debug all Konva Text style properties
  useEffect(() => {
    console.log('Konva Text ALL style properties:', { 
      id,
      fontWeight: style.fontWeight,
      fontWeightType: typeof style.fontWeight,
      fontWeightLength: style.fontWeight ? style.fontWeight.length : 0,
      fontWeightBold: style.fontWeight === 'bold',
      fontWeightNormal: style.fontWeight === 'normal',
      fontStyle: style.fontStyle,
      textDecoration: style.textDecoration,
      fontSize: style.fontSize,
      fontFamily: style.fontFamily,
      isEditing,
      forceRender
    });
  }, [id, style.fontWeight, style.fontStyle, style.textDecoration, style.fontSize, style.fontFamily, isEditing, forceRender]);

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
    // If we just finished dragging, ignore the click
    if (isDraggingRef.current) {
      return;
    }
    
    e.evt.preventDefault();
    e.evt.stopPropagation();
    
    // If already editing, do nothing
    if (isEditing) {
      return;
    }
    
    // If already selected, start editing
    if (isSelected) {
      onStartEdit();
      return;
    }
    
    // If not selected, select it first then start editing
    if (!isSelected) {
      onSelect();
      setTimeout(() => {
        onStartEdit();
      }, 0);
    }
  }, [isSelected, isEditing, onSelect, onStartEdit]);

  const handleDragStart = useCallback(() => {
    isDraggingRef.current = true;
  }, []);

  const displayText = content || 'Click here to add text';
  
  const textColor = content ? (style.color || '#000000') : '#999999';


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
          onMouseEnter={() => console.log('Mouse enter on text element:', id)}
          onMouseLeave={() => console.log('Mouse leave on text element:', id)}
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
          enabledAnchors={['middle-left', 'middle-right', 'top-center', 'bottom-center', 'top-left', 'top-right', 'bottom-left', 'bottom-right']}
          rotateEnabled={true}
          anchorSize={8}
          anchorStroke="#3B82F6"
          anchorFill="#ffffff"
          anchorStrokeWidth={2}
          anchorCornerRadius={2}
          rotationAnchorOffset={20}
          keepRatio={false}
          flipEnabled={false}
        />
      )}
    </React.Fragment>
  );
}

