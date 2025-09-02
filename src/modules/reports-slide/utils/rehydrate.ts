export interface RehydrateResult<T> {
  slides: T[];
  changed: boolean;
}

function getByPath(obj: any, path: string | undefined) {
  if (!path) return undefined;
  try {
    return path.split('.').reduce((acc: any, key: string) => acc?.[key], obj);
  } catch {
    return undefined;
  }
}

export function rehydrateSlides<TSlide extends { elements: any[] }>(
  slides: TSlide[],
  property: any
): RehydrateResult<TSlide> {
  let changed = false;
  const nextSlides = slides.map((slide) => {
    const nextEls = slide.elements.map((el: any) => {
      // Skip label/value pairs (dropped as fixed text from panel)
      if (el?.type === 'text' && (el as any).templateBinding == null && typeof el.content === 'string') {
        return el;
      }
      if (el?.type !== 'text' || !el?.templateBinding) return el;
      const raw = getByPath({ property }, el.templateBinding);
      const hasValue = !(raw === null || raw === undefined || raw === '');
      const str = hasValue ? String(raw) : 'NaN';
      // Replace only the token if present to preserve labels (e.g., "Bedrooms: {{property.bedrooms}}")
      const token = `{{${el.templateBinding}}}`;
      if (typeof el.content === 'string' && el.content.includes(token)) {
        const nextContent = el.content.replace(token, str);
        if (nextContent === el.content) return el;
        changed = true;
        return { ...el, content: nextContent };
      }
      // No token found: try to preserve a prefix label like "Bedrooms: 3"
      if (typeof el.content === 'string') {
        const m = el.content.match(/^\s*([^:]+):\s*(.*)$/);
        if (m && m[1]) {
          const label = m[1].trim();
          const nextContent = `${label}: ${str}`;
          if (nextContent !== el.content) {
            changed = true;
            return { ...el, content: nextContent };
          }
        }
      }
      if (String(el.content ?? '') === str) return el;
      changed = true;
      return { ...el, content: str };
    });
    return { ...slide, elements: nextEls } as TSlide;
  });
  return { slides: nextSlides, changed };
}