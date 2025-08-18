import { useEffect, useMemo, useState } from 'react';

interface UseElementToolbarPositionArgs {
  element: { position: { x: number; y: number }; size: { width: number; height: number } } | null;
  overrideRect?: { x: number; y: number; width: number; height: number } | null;
  stageRef: any;
  containerRef?: React.RefObject<HTMLElement | null> | null;
  containerSize: { width: number; height: number };
  slideWidth: number;
  slideHeight: number;
  baseScale: number;
  zoom: number;
  alwaysAbove?: boolean;
}

export function useElementToolbarPosition({
  element,
  overrideRect,
  stageRef,
  containerRef,
  containerSize,
  slideWidth,
  slideHeight,
  baseScale,
  zoom,
  alwaysAbove = true,
}: UseElementToolbarPositionArgs) {
  const [position, setPosition] = useState<{ left: number; top: number; isPortaled: boolean }>({ left: -9999, top: -9999, isPortaled: false });

  useEffect(() => {
    if ((!element && !overrideRect) || !stageRef?.current) {
      setPosition({ left: -9999, top: -9999, isPortaled: false });
      return;
    }

    try {
      const stage = stageRef.current;
      const stageRect = stage.container().getBoundingClientRect();
      const containerRect = containerRef?.current?.getBoundingClientRect?.() || stageRect;

      const groupX = (containerSize.width - slideWidth * baseScale * zoom) / 2;
      const groupY = (containerSize.height - slideHeight * baseScale * zoom) / 2;
      const groupScaleX = baseScale * zoom;
      const groupScaleY = baseScale * zoom;
      const rect = overrideRect || (element
        ? { x: element.position.x, y: element.position.y, width: element.size.width, height: element.size.height }
        : null);
      if (!rect) {
        setPosition({ left: -9999, top: -9999, isPortaled: false });
        return;
      }
      const elementCenterX = rect.x + rect.width / 2;
      const elementTopY = rect.y;

      const screenX = stageRect.left + groupX + elementCenterX * groupScaleX;
      const screenY = stageRect.top + groupY + elementTopY * groupScaleY;

      // Convert to container-local coordinates
      const localX = screenX - containerRect.left;
      const localY = screenY - containerRect.top;

      // Prefer above, give extra clearance for rotation handle. If alwaysAbove is false, allow flip below.
      const offset = 12; // small gap from element edge
      const rotationClearance = 50; // room for rotation handle + margin
      const toolbarEstimatedHeight = 44;
      const proposedTopLocal = localY - (toolbarEstimatedHeight + offset + rotationClearance);
      const needsPortal = alwaysAbove && proposedTopLocal < 8;

      if (needsPortal) {
        // Compute fixed-screen coordinates so we can render outside container
        const leftScreen = Math.min(window.innerWidth - 8, Math.max(8, screenX));
        const topScreen = Math.max(8, screenY - (toolbarEstimatedHeight + offset + rotationClearance));
        setPosition({ left: leftScreen, top: topScreen, isPortaled: true });
      } else {
        const topLocal = !alwaysAbove && proposedTopLocal < 8 ? localY + offset : Math.max(8, proposedTopLocal);
        const leftLocal = Math.min(containerSize.width - 8, Math.max(8, localX));
        setPosition({ left: leftLocal, top: topLocal, isPortaled: false });
      }
    } catch (_) {
      setPosition({ left: -9999, top: -9999, isPortaled: false });
    }
  }, [element?.position.x, element?.position.y, element?.size.width, element?.size.height, overrideRect?.x, overrideRect?.y, overrideRect?.width, overrideRect?.height, stageRef, containerRef?.current, containerSize.width, containerSize.height, slideWidth, slideHeight, baseScale, zoom]);

  return useMemo(
    () => ({
      left: position.left,
      top: position.top,
      isPortaled: position.isPortaled,
    }),
    [position.left, position.top, position.isPortaled]
  );
}

