import { DRAG_MIME } from './constants';

export type ElementKind = 'text' | 'image';

export interface TextDragData {
  kind: 'element';
  element: {
    type: 'text';
    // optional binding (legacy). When omitted, the content is treated as plain text
    binding?: string; // e.g., property.address.full
    // Label/Value pair drop (no binding/rehydrate). If present, CanvasEditor will create two text nodes
    isLabelValuePair?: boolean;
    pairLabel?: string;
    pairValue?: string;
    pairValueBinding?: string;
    pairBinding?: string;
    placeholder?: string;
    // Whether to hydrate from backend data immediately (presentation) or keep as placeholder
    showResolvedValue?: boolean;
    defaultStyle?: Partial<{
      fontSize: number;
      fontFamily: string;
      fontWeight: string;
      fontStyle: string;
      textDecoration: string;
      color: string;
      textAlign: 'left' | 'center' | 'right' | 'justify';
      lineHeight: number;
    }>;
    defaultSize?: { width: number; height: number }; // normalized 0..1
  };
}

export interface ImageDragData {
  kind: 'element';
  element: {
    type: 'image';
    src?: string; // optional placeholder image
    alt?: string;
    defaultSize?: { width: number; height: number }; // normalized 0..1
    style?: Partial<{ opacity: number; brightness: number; contrast: number; saturation: number; blur: number }>;
  };
}

export type ReiDragPayload = TextDragData | ImageDragData;

export const serializePayload = (p: ReiDragPayload): string => JSON.stringify(p);
export const parsePayload = (raw: string): ReiDragPayload | null => {
  try {
    const obj = JSON.parse(raw);
    if (obj && obj.kind === 'element' && obj.element && (obj.element.type === 'text' || obj.element.type === 'image')) return obj;
    return null;
  } catch {
    return null;
  }
};

export const setDragData = (e: React.DragEvent, payload: ReiDragPayload) => {
  e.dataTransfer.setData(DRAG_MIME, serializePayload(payload));
  e.dataTransfer.effectAllowed = 'copy';
};

export const getDragData = (e: any): ReiDragPayload | null => {
  const raw = e?.evt?.dataTransfer?.getData?.(DRAG_MIME) ?? e?.dataTransfer?.getData?.(DRAG_MIME);
  if (!raw) return null;
  return parsePayload(raw);
};

