import React, { useRef, useEffect, useState } from 'react';
import { Group, Rect, Text, Image as KonvaImage, Line, Circle, RegularPolygon, Transformer } from 'react-konva';
import type { SlideElement } from '../types/slideTypes';

interface TransformableElementProps {
  element: SlideElement;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<SlideElement>) => void;
  onDelete: () => void;
  slideWidth: number;
  slideHeight: number;
}

export function TransformableElement({
  element,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  slideWidth,
  slideHeight,
}: TransformableElementProps) {
  const elementRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (isSelected && elementRef.current) {
      transformerRef.current.nodes([elementRef.current]);
      transformerRef.current.getLayer().batchDraw();
    }
  }, [isSelected, element.id]);

  useEffect(() => {
    if (element.type === 'image' && 'src' in element && element.src) {
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        setImage(img);
      };
      img.src = element.src;
    }
  }, [element.type, element]);

  // Function to normalize rotation to 0-360 range
  const normalizeRotation = (rotation: number): number => {
    // Convert negative rotation to positive 0-360 range
    let normalized = rotation % 360;
    if (normalized < 0) {
      normalized += 360;
    }
    return normalized;
  };

  const handleTransform = () => {
    if (elementRef.current) {
      const node = elementRef.current;
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();

      // IMPORTANT: Keep the original position, don't update it during rotation
      // This ensures the element rotates in place around its center
      const newPosition = {
        x: element.position.x, // Keep original position
        y: element.position.y, // Keep original position
      };

      node.scaleX(1);
      node.scaleY(1);

      // Normalize rotation to 0-360 range
      const normalizedRotation = normalizeRotation(node.rotation());

      onUpdate({
        position: newPosition,
        size: {
          width: Math.max(5, node.width() * scaleX),
          height: Math.max(5, node.height() * scaleY),
        },
        rotation: normalizedRotation,
      });
    }
  };

  const handleDragEnd = () => {
    if (elementRef.current) {
      const node = elementRef.current;
      // If the node uses centered offsets (like image), convert back to top-left position
      const hasCenteredOffset = (node.offsetX && node.offsetX() !== 0) || (node.offsetY && node.offsetY() !== 0);
      const topLeftX = hasCenteredOffset ? node.x() - (node.width() / 2) : node.x();
      const topLeftY = hasCenteredOffset ? node.y() - (node.height() / 2) : node.y();
      onUpdate({
        position: {
          x: topLeftX,
          y: topLeftY,
        },
      });
    }
  };

  const renderElement = () => {
    const commonProps = {
      x: element.position.x,
      y: element.position.y,
      width: element.size.width,
      height: element.size.height,
      rotation: element.rotation,
      draggable: !element.locked,
      onClick: onSelect,
      onTap: onSelect,
      onTransformEnd: handleTransform,
      onDragEnd: handleDragEnd,
    };

    switch (element.type) {
      case 'text':
        return (
          <Text
            ref={elementRef}
            {...commonProps}
            text={element.content}
            fontSize={element.style.fontSize}
            fontFamily={element.style.fontFamily}
            fontStyle={element.style.fontStyle}
            fontWeight={element.style.fontWeight}
            fill={element.style.color}
            align={element.style.textAlign}
            lineHeight={element.style.lineHeight}
            textDecoration={element.style.textDecoration}
            padding={5}
            cornerRadius={4}
            stroke={isSelected ? '#3b82f6' : 'transparent'}
            strokeWidth={isSelected ? 2 : 0}
          />
        );

      case 'image':
        return (
          <KonvaImage
            ref={elementRef}
            {...commonProps}
            image={image || undefined}
            cornerRadius={4}
            stroke={isSelected ? '#3b82f6' : 'transparent'}
            strokeWidth={isSelected ? 2 : 0}
            opacity={element.style.opacity}
            // Ensure image rotates around its center
            offsetX={element.size.width / 2}
            offsetY={element.size.height / 2}
            x={element.position.x + element.size.width / 2}
            y={element.position.y + element.size.height / 2}
          />
        );

      case 'shape':
        return renderShape(element, commonProps);

      case 'line':
        return (
          <Line
            ref={elementRef}
            points={element.points}
            stroke={element.style.stroke}
            strokeWidth={element.style.strokeWidth}
            lineCap={element.lineCap}
            lineJoin={element.lineJoin}
            opacity={element.style.opacity}
            draggable={!element.locked}
            onClick={onSelect}
            onTap={onSelect}
            onTransformEnd={handleTransform}
            onDragEnd={handleDragEnd}
          />
        );

      case 'chart':
        return (
          <Rect
            ref={elementRef}
            {...commonProps}
            fill="#f3f4f6"
            stroke={isSelected ? '#3b82f6' : '#d1d5db'}
            strokeWidth={isSelected ? 2 : 1}
            cornerRadius={4}
          />
        );

      case 'table':
        return (
          <Rect
            ref={elementRef}
            {...commonProps}
            fill="#ffffff"
            stroke={isSelected ? '#3b82f6' : '#d1d5db'}
            strokeWidth={isSelected ? 2 : 1}
            cornerRadius={4}
          />
        );

      default:
        return null;
    }
  };

  const renderShape = (shapeElement: any, commonProps: any) => {
    const { shapeType, style } = shapeElement;

    switch (shapeType) {
      case 'rectangle':
        return (
          <Rect
            ref={elementRef}
            {...commonProps}
            fill={style.fill}
            stroke={style.stroke}
            strokeWidth={style.strokeWidth}
            opacity={style.opacity}
            cornerRadius={4}
            shadowColor={style.shadowColor}
            shadowBlur={style.shadowBlur}
            shadowOffsetX={style.shadowOffsetX}
            shadowOffsetY={style.shadowOffsetY}
          />
        );

      case 'circle':
        return (
          <Circle
            ref={elementRef}
            {...commonProps}
            radius={Math.min(commonProps.width, commonProps.height) / 2}
            fill={style.fill}
            stroke={style.stroke}
            strokeWidth={style.strokeWidth}
            opacity={style.opacity}
            shadowColor={style.shadowColor}
            shadowBlur={style.shadowBlur}
            shadowOffsetX={style.shadowOffsetX}
            shadowOffsetY={style.shadowOffsetY}
          />
        );

      case 'triangle':
        return (
          <RegularPolygon
            ref={elementRef}
            {...commonProps}
            sides={3}
            radius={Math.min(commonProps.width, commonProps.height) / 2}
            fill={style.fill}
            stroke={style.stroke}
            strokeWidth={style.strokeWidth}
            opacity={style.opacity}
            shadowColor={style.shadowColor}
            shadowBlur={style.shadowBlur}
            shadowOffsetX={style.shadowOffsetX}
            shadowOffsetY={style.shadowOffsetY}
          />
        );

      default:
        return (
          <Rect
            ref={elementRef}
            {...commonProps}
            fill={style.fill}
            stroke={style.stroke}
            strokeWidth={style.strokeWidth}
            opacity={style.opacity}
          />
        );
    }
  };

  if (!element.visible) {
    return null;
  }

  return (
    <Group>
      {renderElement()}
      {isSelected && (
        <Transformer
          ref={transformerRef}
          boundBoxFunc={(oldBox, newBox) => {
            // Limit resize
            const minWidth = 5;
            const minHeight = 5;
            const maxWidth = slideWidth;
            const maxHeight = slideHeight;

            if (newBox.width < minWidth || newBox.height < minHeight) {
              return oldBox;
            }
            if (newBox.width > maxWidth || newBox.height > maxHeight) {
              return oldBox;
            }
            return newBox;
          }}
          // Ensure rotation happens around element center
          centerOffset={{ x: element.size.width / 2, y: element.size.height / 2 }}
          rotationAnchorOffset={20}
          shouldOverdrawWholeArea={true}
        />
      )}
    </Group>
  );
} 