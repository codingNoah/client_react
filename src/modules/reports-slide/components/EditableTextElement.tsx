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
      
      console.log('Transform event triggered for element:', id);
      console.log('Current node state:', {
          x: node.x(),
          y: node.y(),
        scaleX: node.scaleX(),
        scaleY: node.scaleY(),
        rotation: node.rotation(),
        width: node.width(),
        height: node.height()
      });

      // Get the current transform values
      const currentScaleX = node.scaleX();
      const currentScaleY = node.scaleY();
      const currentRotation = node.rotation();
      
      // IMPORTANT: Get the actual transformed position from the node
      // This includes any dragging that happened during the transform
      const currentX = node.x();
      const currentY = node.y();

      // Calculate new dimensions based on scale
      const newWidth = Math.max(50, size.width * currentScaleX);
      const newHeight = Math.max(50, size.height * currentScaleY);

      // Use the actual transformed position, not the original position
      const newPosition = {
        x: currentX, // Use the actual transformed position
        y: currentY, // Use the actual transformed position
      };
      
      const newSize = {
        width: newWidth,
        height: newHeight,
      };

      console.log('Transform update:', { 
        newPosition, 
        newSize, 
        rotation: currentRotation,
        scaleX: currentScaleX,
        scaleY: currentScaleY
      });

      // Update the element with new properties
      onUpdate({
        position: newPosition,
        size: newSize,
        rotation: currentRotation, // Keep the actual rotation
      });

      // Reset the node's transform to prevent accumulation
      node.scaleX(1);
      node.scaleY(1);
      node.rotation(0);
      node.x(0);
      node.y(0);
      
      // Force a re-render to ensure the transformer updates
      setForceRender(prev => prev + 1);
    }
  }, [onUpdate, size.width, size.height, id]);

  const handleDragEnd = useCallback(() => {
    if (groupRef.current) {
      const node = groupRef.current;
      const newPosition = {
        x: node.x(),
        y: node.y(),
      };
      
      console.log('Drag update:', newPosition);
      
      onUpdate({
        position: newPosition,
      });
    }
  }, [onUpdate]);

  const handleClick = useCallback((e: any) => {
    e.evt.preventDefault();
    e.evt.stopPropagation();
    
    console.log('Text element clicked:', { 
      id, 
      isSelected, 
      isEditing, 
      event: e.evt.type,
      hasOnSelect: !!onSelect,
      hasOnStartEdit: !!onStartEdit
    });
    
    // Stop any active dragging
    if (isDraggingRef.current && groupRef.current) {
      groupRef.current.stopDrag();
      isDraggingRef.current = false;
    }
    
    // If already editing, do nothing (let the TextEditor handle it)
    if (isEditing) {
      console.log('Element is already being edited, ignoring click');
      return;
    }
    
    // If already selected, start editing immediately (Google Slides behavior)
    if (isSelected) {
      console.log('Element is already selected, starting text edit for element:', id);
      console.log('Calling onStartEdit for element:', id);
      onStartEdit();
      console.log('onStartEdit called, checking if editing started...');
      return;
    }
    
    // If not selected, select it first and then start editing
    if (!isSelected) {
      console.log('Element was not selected, now selecting it and starting edit');
      console.log('Calling onSelect for element:', id);
      onSelect();
      console.log('onSelect called, now starting edit after selection');
      // Start editing immediately after selection
      setTimeout(() => {
        console.log('Starting edit after selection for element:', id);
        onStartEdit();
      }, 0);
    }
  }, [isSelected, isEditing, onSelect, onStartEdit, id]);

  const handleDragStart = useCallback(() => {
    isDraggingRef.current = true;
  }, []);

  // Only show placeholder when content is truly empty (no whitespace or actual text)
  const hasContent = content && content.trim().length > 0;
  const displayText = hasContent ? content : 'Click to edit';
  
  // Use muted color for placeholder, normal color for content
  const textColor = hasContent ? (style.color || '#000000') : '#9ca3af';
  
  // Ensure we never show placeholder when there's any content
  const shouldShowPlaceholder = !hasContent && !isEditing;
  
  // Debug logging to see what's happening
  console.log('EditableTextElement render:', { 
    id, 
    content, 
    hasContent, 
    displayText, 
    isEditing,
    position 
  });
  
  // Force re-render when content changes to ensure placeholder updates
  useEffect(() => {
    if (content !== undefined) {
      setForceRender(prev => prev + 1);
    }
  }, [content]);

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
      
      {/* Transformer (Resizer) - Must be outside the group it transforms */}
      {isSelected && (
        <Transformer
          ref={transformerRef}
          x={position.x}
          y={position.y}
          rotation={rotation} // Apply the same rotation as the element
          boundBoxFunc={(oldBox, newBox) => {
            // Ensure minimum size constraints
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
          // Ensure proper rotation handling
          rotationAnchorOffset={20}
          rotateAnchorOffset={20}
          // Set the rotation center to the element's center
          centerOffset={{ x: size.width / 2, y: size.height / 2 }}
          // Ensure the transformer follows the element's rotation
          shouldOverdrawWholeArea={true}
          ignoreStroke={true}
          padding={5}
          keepRatio={false}
          flipEnabled={false}
        />
      )}
    </React.Fragment>
  );
}

