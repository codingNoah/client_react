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
      if (el?.type !== 'text' || !el?.templateBinding) return el;
      const value = getByPath({ property }, el.templateBinding);
      if (value == null) return el;
      const str = String(value);
      if (String(el.content ?? '') === str) return el;
      changed = true;
      return { ...el, content: str };
    });
    return { ...slide, elements: nextEls } as TSlide;
  });
  return { slides: nextSlides, changed };
}