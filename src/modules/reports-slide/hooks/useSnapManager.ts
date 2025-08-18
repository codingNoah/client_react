import type { SlideElement } from '../types/slideTypes';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SnapOptions {
  resizing?: boolean;
}

export interface SnapResult extends Rect {
  snappedX?: boolean;
  snappedY?: boolean;
  guideX?: number;
  guideY?: number;
}

function getEdges(r: Rect) {
  return {
    l: r.x,
    r: r.x + r.width,
    t: r.y,
    b: r.y + r.height,
  };
}

/**
 * Build a list of snap targets (in slide coordinates) from stage and other elements.
 */
function buildTargets(elements: SlideElement[], excludeId: string, stage: Rect) {
  const stageCenterX = stage.x + stage.width / 2;
  const stageCenterY = stage.y + stage.height / 2;
  const targetsX: number[] = [stage.x, stageCenterX, stage.x + stage.width];
  const targetsY: number[] = [stage.y, stageCenterY, stage.y + stage.height];

  for (const el of elements) {
    if (el.id === excludeId) continue;
    const r = { x: el.position.x, y: el.position.y, width: el.size.width, height: el.size.height };
    const e = getEdges(r);
    const cx = r.x + r.width / 2;
    const cy = r.y + r.height / 2;
    targetsX.push(e.l, cx, e.r);
    targetsY.push(e.t, cy, e.b);
  }
  return { targetsX, targetsY };
}

/**
 * Returns a function that snaps a proposed rect to nearby edges.
 */
export function useSnapManager(
  elements: SlideElement[] | undefined,
  stage: Rect,
  threshold: number = 6,
  gridSize: number = 20,
) {
  return function snapRect(currentId: string, proposed: Rect, opts?: SnapOptions): SnapResult {
    const rect: SnapResult = { ...proposed };
    if (!elements || elements.length === 0) return rect;

    const { targetsX, targetsY } = buildTargets(elements, currentId, stage);
    // Add grid targets
    if (gridSize > 0) {
      for (let x = stage.x; x <= stage.x + stage.width; x += gridSize) targetsX.push(x);
      for (let y = stage.y; y <= stage.y + stage.height; y += gridSize) targetsY.push(y);
    }
    const e = getEdges(rect);

    // Snap horizontally (left/right)
    let bestDX = Number.POSITIVE_INFINITY;
    let bestX: number | null = null;
    let snapLeft = true; // if false snap right
    for (const tx of targetsX) {
      const dLeft = Math.abs(e.l - tx);
      if (dLeft <= threshold && dLeft < bestDX) {
        bestDX = dLeft; bestX = tx; snapLeft = true;
      }
      const dRight = Math.abs(e.r - tx);
      if (dRight <= threshold && dRight < bestDX) {
        bestDX = dRight; bestX = tx; snapLeft = false;
      }
    }
    if (bestX !== null) {
      if (opts?.resizing && !snapLeft) {
        // resizing and snapping right edge: prefer adjust width
        rect.width = Math.max(1, bestX - rect.x);
      } else {
        // snap left edge by shifting x
        rect.x = snapLeft ? bestX : bestX - rect.width;
      }
      rect.snappedX = true;
      rect.guideX = bestX;
    }

    // Snap vertically (top/bottom)
    let bestDY = Number.POSITIVE_INFINITY;
    let bestY: number | null = null;
    let snapTop = true;
    for (const ty of targetsY) {
      const dTop = Math.abs(e.t - ty);
      if (dTop <= threshold && dTop < bestDY) {
        bestDY = dTop; bestY = ty; snapTop = true;
      }
      const dBottom = Math.abs(e.b - ty);
      if (dBottom <= threshold && dBottom < bestDY) {
        bestDY = dBottom; bestY = ty; snapTop = false;
      }
    }
    if (bestY !== null) {
      if (opts?.resizing && !snapTop) {
        rect.height = Math.max(1, bestY - rect.y);
      } else {
        rect.y = snapTop ? bestY : bestY - rect.height;
      }
      rect.snappedY = true;
      rect.guideY = bestY;
    }

    return rect;
  };
}

