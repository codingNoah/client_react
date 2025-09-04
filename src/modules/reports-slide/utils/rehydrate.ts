import { formatValue } from "@/modules/reports-slide/utils/lib/utils";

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

function isEmptyValue(value: any): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.filter(Boolean).length === 0;
  return false;
}

export function rehydrateSlides<TSlide extends { elements: any[] }>(
  slides: TSlide[],
  property: any
): RehydrateResult<TSlide> {
  let changed = false;

  
  const nextSlides = slides.map((slide) => {
    const nextEls = slide.elements.map((el: any) => {
      if (el?.type !== 'text') return el;
     
      if (!el.templateBinding && el.pairValueBinding) {
        el = { ...el, templateBinding: el.pairValueBinding };
        changed = true;
      }
      
      if (!el.templateBinding) return el;

      const raw = getByPath({ property }, el.templateBinding);
      const hasValue = !isEmptyValue(raw);
      const valueStr = hasValue ? formatValue(raw) : 'NaN';

      // Replace token if present (explicit templating -> always update)
      const token = `{{${el.templateBinding}}}`;
      if (typeof el.content === 'string' && el.content.includes(token)) {
        const nextContent = el.content.replace(token, valueStr);
        if (nextContent === el.content) return el;
        changed = true;
        return { ...el, content: nextContent };
      }

      
      if (!hasValue) return el;

      if (String(el.content ?? '') === valueStr) return el;
      changed = true;
      return { ...el, content: valueStr };
    });
    return { ...slide, elements: nextEls } as TSlide;
  });
  return { slides: nextSlides, changed };
}