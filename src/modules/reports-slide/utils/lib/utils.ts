export function contrastColor(hexColor: string): string {
    const hex = hexColor.replace(/^#/, "");
  
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
  
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  
    return luminance > 0.5 ? "#000000" : "#FFFFFF";
}


export function formatValue(value: any): string {
    if (value == null) return '';
    if (Array.isArray(value)) {
      return value
        .filter(Boolean)
        .map((v) =>
          typeof v === 'string'
            ? v
                .replace(/_/g, ' ')
                .replace(/^\w/, (c) => c.toUpperCase())
            : v
        )
        .join(', ');
    }
    if (typeof value === 'string') {
      return value
        .replace(/_/g, ' ')
        .replace(/^\w/, (c) => c.toUpperCase());
    }
    if (typeof value === 'object') {
      try { return JSON.stringify(value); } catch { return String(value); }
    }
    return String(value);
}