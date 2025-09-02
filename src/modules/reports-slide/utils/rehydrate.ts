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

  const inferBindingFromContent = (text: string): string | undefined => {
    const candidates: Array<{ binding: string; value: any; toString: string[] }> = [];
    const get = (p: any, path: string) => getByPath({ property: p }, path.replace(/^property\./, 'property.'));
    const push = (binding: string) => {
      const val = get(property, binding);
      if (val === undefined || val === null) return;
      const raw = String(val);
      const numeric = raw.replace(/[,\s]/g, '');
      const maybeCurrency = raw.startsWith('$') ? raw : `$${raw}`;
      candidates.push({ binding: binding, value: val, toString: [raw, numeric, maybeCurrency] });
    };
    // Whitelist of supported bindings
    ['property.address.full','property.price','property.bedrooms','property.bathrooms','property.squareFeet','property.lotSize','property.description'].forEach(push);

    const trimmed = text.trim();
    // Try label pattern "Label: value"
    let probe = trimmed;
    const m = trimmed.match(/^([^:]+):\s*(.*)$/);
    if (m) probe = m[2].trim();

    for (const c of candidates) {
      if (c.toString.some(s => s && s.toString().trim() === probe)) return c.binding;
    }
    return undefined;
  };
  const nextSlides = slides.map((slide) => {
    const nextEls = slide.elements.map((el: any) => {
      if (el?.type !== 'text') return el;
      // If missing binding, try to infer from current content and attach it for future updates
      if (!el.templateBinding && typeof el.content === 'string') {
        const inferred = inferBindingFromContent(el.content);
        if (inferred) {
          el = { ...el, templateBinding: inferred };
          changed = true;
        } else {
          return el;
        }
      }
      if (!el.templateBinding) return el;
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