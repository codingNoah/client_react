import { DRAG_MIME } from './constants';

export type ElementKind = 'text' | 'image';

export interface TextDragData {
  kind: 'element';
  element: {
    type: 'text';
    binding?: string; 
    isLabelValuePair?: boolean;
    pairLabel?: string;
    pairValue?: string;
    pairValueBinding?: string;
    pairBinding?: string;
    placeholder?: string;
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
    templateBinding?: string;
    defaultSize?: { width: number; height: number }; // normalized 0..1
    hyperlink?: string;
  };
}

export interface ImageDragData {
  kind: 'element';
  element: {
    type: 'image';
    s3Key?: string;
    src?: string; // optional placeholder image
    alt?: string;
    hyperlink?: string;
    templateBinding?: string;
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

