import type { Slide } from "../types/slideTypes";

export interface ContentEnvelope {
  schemaVersion: string;
  derivedFromTemplateId?: string;
  slides: any[];
}

const sanitizeStyle = (style: any) => {
  if (!style) return undefined;
  const {
    fontSize,
    fontFamily,
    fontWeight,
    color,
    textAlign,
    lineHeight,
    fontStyle,
    textDecoration,
    // ignore others
  } = style;
  return {
    ...(fontSize !== undefined ? { fontSize } : {}),
    ...(fontFamily ? { fontFamily } : {}),
    ...(fontWeight ? { fontWeight } : {}),
    ...(color ? { color } : {}),
    ...(textAlign ? { textAlign } : {}),
    ...(lineHeight !== undefined ? { lineHeight } : {}),
    ...(fontStyle ? { fontStyle } : {}),
    ...(textDecoration ? { textDecoration } : {}),
  };
};

export function buildTemplateContent(slides: Slide[]): ContentEnvelope {
  const mapped = slides.map((s) => ({
    id: s.id,
    title: s.title,
    elements: s.elements.map((el: any) => {
      const base: any = {
        id: el.id,
        type: el.type,
        position: el.position,
        size: el.size,
        rotation: el.rotation,
        zIndex: el.zIndex,
        locked: el.locked,
        visible: el.visible,
      };
      if (el.type === "text") {
        const binding = el.templateBinding;
        base.content = binding ? `{{${binding}}}` : (el.content ?? "");
        base.style = sanitizeStyle(el.style);
      } else if (el.type === "image") {
        // If we ever support templateBinding for image, prefer content placeholder
        base.templateBinding = el.templateBinding;
        base.src = el.src;
        base.alt = el.alt;
        base.style = el.style ? { ...el.style } : undefined;
      } else if (el.type === "shape") {
        base.shapeType = el.shapeType;
        base.style = el.style ? { ...el.style } : undefined;
      } else if (el.type === "line") {
        base.points = el.points;
        base.style = el.style ? { ...el.style } : undefined;
      } else {
        // pass through for any future types
        Object.assign(base, el);
      }
      return base;
    }),
    background: s.background,
    size: s.size,
  }));
  return { schemaVersion: "1.0", slides: mapped };
}

export function buildPresentationContent(slides: Slide[], derivedFromTemplateId?: string): ContentEnvelope {
  const mapped = slides.map((s) => ({
    id: s.id,
    title: s.title,
    elements: s.elements.map((el: any) => {
      const base: any = {
        id: el.id,
        type: el.type,
        position: el.position,
        size: el.size,
        rotation: el.rotation,
        zIndex: el.zIndex,
        locked: el.locked,
        visible: el.visible,
      };
      if (el.type === "text") {
        base.content = el.content ?? "";
        // Persist binding so we can rehydrate on open
        if (el.templateBinding) base.templateBinding = el.templateBinding;
        base.style = sanitizeStyle(el.style);
      } else if (el.type === "image") {
        base.templateBinding = el.templateBinding;
        base.src = el.src;
        base.alt = el.alt;
        base.style = el.style ? { ...el.style } : undefined;
      } else if (el.type === "shape") {
        base.shapeType = el.shapeType;
        base.style = el.style ? { ...el.style } : undefined;
      } else if (el.type === "line") {
        base.points = el.points;
        base.style = el.style ? { ...el.style } : undefined;
      } else {
        Object.assign(base, el);
      }
      return base;
    }),
    background: s.background,
    size: s.size,
  }));
  return derivedFromTemplateId
    ? { schemaVersion: "1.0", derivedFromTemplateId, slides: mapped }
    : { schemaVersion: "1.0", slides: mapped };
}

// Generate a first-slide JPEG data URL using an offscreen DOM and html2canvas
export async function generateSlideThumbnail(slide: Slide): Promise<string> {
  const html2canvas = (await import('html2canvas')).default;
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.top = '-9999px';
  container.style.left = '-9999px';
  container.style.width = `${slide.size.width}px`;
  container.style.height = `${slide.size.height}px`;
  container.style.background = slide.background.type === 'color' ? slide.background.value : '#ffffff';
  container.style.overflow = 'hidden';

  const slideDiv = document.createElement('div');
  slideDiv.style.width = `${slide.size.width}px`;
  slideDiv.style.height = `${slide.size.height}px`;
  slideDiv.style.position = 'relative';
  slideDiv.style.backgroundColor = slide.background.type === 'color' ? slide.background.value : '#ffffff';

  const padding = 8;
  slide.elements.forEach((el: any) => {
    const elDiv = document.createElement('div');
    elDiv.style.position = 'absolute';
    elDiv.style.left = `${el.position.x}px`;
    elDiv.style.top = `${el.position.y}px`;
    elDiv.style.width = `${el.size.width}px`;
    elDiv.style.height = `${el.size.height}px`;
    elDiv.style.transform = `rotate(${el.rotation}deg)`;
    elDiv.style.transformOrigin = 'center center';
    if (el.type === 'text') {
      elDiv.style.fontFamily = el.style?.fontFamily || 'Arial';
      elDiv.style.fontSize = `${el.style?.fontSize || 24}px`;
      elDiv.style.color = el.style?.color || '#000000';
      elDiv.style.fontWeight = el.style?.fontWeight || 'normal';
      elDiv.style.lineHeight = (el.style?.lineHeight ?? 1.2).toString();
      elDiv.style.whiteSpace = 'pre-wrap';
      elDiv.style.wordBreak = 'break-word';
      elDiv.style.overflow = 'hidden';
      const inner = document.createElement('div');
      inner.style.position = 'absolute';
      inner.style.left = `${padding}px`;
      inner.style.top = `${padding}px`;
      inner.style.width = `${el.size.width}px`;
      inner.style.height = `${Math.max(1, el.size.height - padding * 2)}px`;
      inner.textContent = el.content || '';
      elDiv.appendChild(inner);
    } else if (el.type === 'image') {
      const img = document.createElement('img');
      img.src = el.src || '';
      img.alt = el.alt || '';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'contain';
      elDiv.appendChild(img);
    } else if (el.type === 'shape') {
      elDiv.style.backgroundColor = '#dbeafe';
      elDiv.style.border = '1px solid #bfdbfe';
      elDiv.style.borderRadius = '4px';
    }
    slideDiv.appendChild(elDiv);
  });

  container.appendChild(slideDiv);
  document.body.appendChild(container);
  try {
    await new Promise((r) => setTimeout(r, 80));
    const canvas = await html2canvas(slideDiv, { scale: 1, useCORS: true, backgroundColor: slide.background.type === 'color' ? slide.background.value : '#ffffff' });
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    return dataUrl;
  } finally {
    document.body.removeChild(container);
  }
}

