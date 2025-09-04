import { useRef, useEffect, useState, useCallback } from 'react';
import { Group, Rect, Text, Image as KonvaImage, Line, Circle, RegularPolygon, Transformer, Label, Tag } from 'react-konva';
import type { SlideElement } from '../types/slideTypes';

interface TransformableElementProps {
  element: SlideElement;
  isSelected: boolean;
  onSelect: (e?: any) => void;
  onUpdate: (updates: Partial<SlideElement>) => void;
  onDelete: () => void;
  slideWidth: number;
  slideHeight: number;
  onLiveBoundsChange?: (rect: { x: number; y: number; width: number; height: number }) => void;
  onSnapRect?: (id: string, rect: { x: number; y: number; width: number; height: number }, opts?: { resizing?: boolean }) => { x: number; y: number; width: number; height: number } | undefined;
  onDragStartCapture?: (id: string, x: number, y: number) => void;
  onDragMoveCapture?: (id: string, x: number, y: number) => void;
  onDragEndCapture?: (id: string, x: number, y: number) => void;
}

export function TransformableElement({
  element,
  isSelected,
  onSelect,
  onUpdate,
  slideWidth,
  slideHeight,
  onLiveBoundsChange,
  onSnapRect,
  onDragStartCapture,
  onDragMoveCapture,
  onDragEndCapture,
}: TransformableElementProps) {
  const elementRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const didUpgradeRef = useRef<boolean>(false);
  const ROTATION_ANCHOR_OFFSET = 24;
  const [rotationIndicator, setRotationIndicator] = useState<{ visible: boolean; x: number; y: number; angle: number }>({
    visible: false,
    x: 0,
    y: 0,
    angle: 0,
  });

  useEffect(() => {
    if (isSelected && elementRef.current) {
      transformerRef.current.nodes([elementRef.current]);
      transformerRef.current.getLayer().batchDraw();
    }
  }, [isSelected, element.id]);

  useEffect(() => {
    if (element.type !== 'image' || !('src' in element) || !element.src) {
      return;
    }
    let isCancelled = false;
    const src = element.src as string;

    const load = (withCors: boolean) => {
      const img = new window.Image();
      if (withCors && !src.startsWith('data:')) {
        try { img.crossOrigin = 'anonymous'; } catch { /* ignore */ }
      }
      img.onload = () => { if (!isCancelled) setImage(img); };
      img.onerror = () => {
        // Retry once without CORS headers if initial attempt fails
        if (withCors) {
          load(false);
        }
      };
      img.src = src;
    };

    // First try with CORS to keep canvas untainted; fallback if server disallows it
    load(true);
    return () => { isCancelled = true; };
  }, [element.type, (element as any).src]);

  // Progressive upgrade: if we have an s3Key, replace preview src with a data URL from redirect-file in background
  useEffect(() => {
    if (element.type !== 'image') return;
    if (didUpgradeRef.current) return;
    const s3Key = (element as any).s3Key as string | undefined;
    const currentSrc = (element as any).src as string | undefined;
    const base = (import.meta as any).env?.VITE_PRESENTATIONS_API_BASE_URL as string | undefined;
    if (!s3Key || !base) return;
    const redirectUrl = `${base}/redirect-file/${s3Key}`;
    if (!currentSrc || currentSrc.startsWith('data:') || currentSrc === redirectUrl) return;
    let cancelled = false;
    (async () => {
      try {
        const resp = await fetch(redirectUrl, { mode: 'cors', credentials: 'omit' });
        const blob = await resp.blob();
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
        if (!cancelled) {
          onUpdate({ src: dataUrl } as any);
          didUpgradeRef.current = true;
        }
      } catch {
        /* ignore */
      }
    })();
    return () => { cancelled = true; };
  }, [element.type, (element as any).s3Key, (element as any).src, onUpdate]);

  // Function to normalize rotation to 0-360 range
  const normalizeRotation = (rotation: number): number => {
    // Convert negative rotation to positive 0-360 range
    let normalized = rotation % 360;
    if (normalized < 0) {
      normalized += 360;
    }
    return normalized;
  };

  const handleDragStart = () => {
    if (elementRef.current && onDragStartCapture) {
      const node = elementRef.current;
      const x = node.x() - (node.offsetX ? node.offsetX() : 0);
      const y = node.y() - (node.offsetY ? node.offsetY() : 0);
      onDragStartCapture(element.id, x, y);
    }
  };

  const handleTransform = () => {
    if (elementRef.current) {
      const node = elementRef.current;
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();

      // Use top-left coordinates (Konva defaults) and keep rotation normalized
      const normalizedRotation = normalizeRotation(node.rotation());

      // Reset scales after computing new size
      node.scaleX(1);
      node.scaleY(1);

      // Convert from node's anchor (which may be centered via offset) to top-left
      const topLeftX = node.x() - (node.offsetX ? node.offsetX() : 0);
      const topLeftY = node.y() - (node.offsetY ? node.offsetY() : 0);

      let next = {
        x: topLeftX,
        y: topLeftY,
        width: Math.max(5, node.width() * scaleX),
        height: Math.max(5, node.height() * scaleY),
      } as { x: number; y: number; width: number; height: number };

      // Preserve aspect ratio for images
      if (element.type === 'image') {
        const ar = (() => {
          try {
            if (image && image.naturalWidth && image.naturalHeight) {
              return image.naturalWidth / Math.max(1, image.naturalHeight);
            }
          } catch {}
          return (element.size.width || 1) / Math.max(1, element.size.height || 1);
        })();
        // Use width as primary and derive height to keep ratio
        next.width = Math.max(5, next.width);
        next.height = Math.max(5, next.width / ar);
        // Reset node dimensions to the constrained values (so Konva reflects it immediately)
        node.width(next.width);
        node.height(next.height);
      }
      if (onSnapRect) {
        const snapped = onSnapRect(element.id, next, { resizing: true });
        if (snapped) {
          next = snapped as any;
          // emit guides via live bounds change API
          if (onLiveBoundsChange && (('guideX' in (snapped as any)) || ('guideY' in (snapped as any)))) {
            try {
              onLiveBoundsChange({ x: (snapped as any).x, y: (snapped as any).y, width: (snapped as any).width, height: (snapped as any).height });
            } catch (_) {}
          }
        }
      }
      onUpdate({ position: { x: next.x, y: next.y }, size: { width: next.width, height: next.height }, rotation: normalizedRotation });

      // Emit live bounds for toolbar follow
      try {
        if (onLiveBoundsChange) {
          const parent = node.getParent();
          const rect = node.getClientRect({ relativeTo: parent });
          onLiveBoundsChange({ x: rect.x, y: rect.y, width: rect.width, height: rect.height });
        }
      } catch (_) {}
    }
  };

  const handleDragEnd = () => {
    if (elementRef.current) {
      const node = elementRef.current;
      const topLeftX = node.x() - (node.offsetX ? node.offsetX() : 0);
      const topLeftY = node.y() - (node.offsetY ? node.offsetY() : 0);
      if (onDragEndCapture) {
        onDragEndCapture(element.id, topLeftX, topLeftY);
      }
      let next = { x: topLeftX, y: topLeftY, width: element.size.width, height: element.size.height };
      if (onSnapRect) {
        const snapped = onSnapRect(element.id, next);
        if (snapped) next = snapped as any;
      }
      onUpdate({ position: { x: next.x, y: next.y } });
    }
  };

  const handleDragMove = () => {
    if (elementRef.current) {
      try {
        const node = elementRef.current;
        const topLeftX = node.x() - (node.offsetX ? node.offsetX() : 0);
        const topLeftY = node.y() - (node.offsetY ? node.offsetY() : 0);
        if (onDragMoveCapture) {
          onDragMoveCapture(element.id, topLeftX, topLeftY);
        }
        if (onSnapRect) {
          onSnapRect(element.id, { x: topLeftX, y: topLeftY, width: element.size.width, height: element.size.height }, {});
        }
        if (onLiveBoundsChange) {
          const parent = node.getParent();
          const rect = node.getClientRect({ relativeTo: parent });
          onLiveBoundsChange({ x: rect.x, y: rect.y, width: rect.width, height: rect.height });
        }
      } catch (_) {}
    }
  };

  const handleTransforming = () => {
    if (elementRef.current) {
      try {
        const node = elementRef.current;
        const scaleX = node.scaleX();
        let scaleY = node.scaleY();
        // Live-enforce aspect ratio for images even if keepRatio is unsupported
        if (element.type === 'image') {
          if (Math.abs(scaleY - scaleX) > 0.0001) {
            node.scaleY(scaleX);
            scaleY = scaleX;
          }
        }
        const next = {
          x: node.x() - (node.offsetX ? node.offsetX() : 0),
          y: node.y() - (node.offsetY ? node.offsetY() : 0),
          width: Math.max(5, node.width() * scaleX),
          height: Math.max(5, node.height() * scaleY),
        };
        if (onSnapRect) {
          onSnapRect(element.id, next, { resizing: true });
        }
        updateRotationIndicator();
      } catch (_) {}
    }
  };

  const updateRotationIndicator = useCallback(() => {
    if (!elementRef.current) return;
    const node = elementRef.current;
    const width = element.size.width || 0;
    const localPoint = {
      x: width / 2,
      y: -(ROTATION_ANCHOR_OFFSET + 18),
    };
    const absolute = node.getAbsoluteTransform().point(localPoint);
    const parent = node.getParent();
    const parentPoint = parent ? parent.getAbsoluteTransform().copy().invert().point(absolute) : absolute;
    const rawAngle = node.rotation();
    const normAngle = ((rawAngle % 360) + 360) % 360;
    setRotationIndicator({ visible: true, x: parentPoint.x, y: parentPoint.y, angle: normAngle });
  }, [element.size.width]);

  const renderElement = () => {
    const commonProps = {
      x: element.position.x,
      y: element.position.y,
      width: element.size.width,
      height: element.size.height,
      rotation: element.rotation,
      draggable: isSelected && !element.locked,
      onClick: onSelect,
      onTap: onSelect,
      onTransformEnd: handleTransform,
      onTransform: handleTransforming,
      onDragStart: handleDragStart,
      onDragEnd: handleDragEnd,
      onDragMove: handleDragMove,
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
            onDragStart={handleDragStart}
            onDragMove={handleDragMove}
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
          keepRatio={element.type === 'image'}
          boundBoxFunc={(oldBox, newBox) => {
            const minWidth = 5;
            const minHeight = 5;
            const maxWidth = slideWidth;
            const maxHeight = slideHeight;
            if (newBox.width < minWidth || newBox.height < minHeight) return oldBox;
            if (newBox.width > maxWidth || newBox.height > maxHeight) return oldBox;
            return newBox;
          }}
          enabledAnchors={element.type === 'image'
            ? ['top-left', 'top-right', 'bottom-left', 'bottom-right']
            : ['middle-left', 'middle-right', 'top-center', 'bottom-center', 'top-left', 'top-right', 'bottom-left', 'bottom-right']}
          rotateEnabled
          rotationSnaps={[0, 90, 180, 270]}
          rotationSnapTolerance={5}
          centeredScaling
          rotationAnchorOffset={24}
        />
      )}

      {/* Rotation angle indicator */}
      {rotationIndicator.visible && isSelected && (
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
          <Text text={`${rotationIndicator.angle.toFixed(1)}°`} fill="#ffffff" fontSize={12} padding={6} />
        </Label>
      )}
    </Group>
  );
} 