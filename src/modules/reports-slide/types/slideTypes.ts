export interface Position {
    x: number;
    y: number;
}

export interface Size {
    width: number;
    height: number;
}

export interface TextStyle {
    fontSize: number;
    fontFamily: string;
    fontWeight: string;
    fontStyle: string;
    textDecoration: string;
    color: string;
    textAlign: 'left' | 'center' | 'right' | 'justify';
    lineHeight: number;
}

export interface ShapeStyle {
    fill: string;
    stroke: string;
    strokeWidth: number;
    opacity: number;
    shadowColor: string;
    shadowBlur: number;
    shadowOffsetX: number;
    shadowOffsetY: number;
}

export interface ImageStyle {
    opacity: number;
    brightness: number;
    contrast: number;
    saturation: number;
    blur: number;
}

export type ElementType = 'text' | 'image' | 'shape' | 'line' | 'chart' | 'table';

export interface BaseElement {
    id: string;
    type: ElementType;
    position: Position;
    size: Size;
    rotation: number;
    zIndex: number;
    locked: boolean;
    visible: boolean;
    // If present, indicates this text is bound to a template path
    templateBinding?: string;
}

export interface TextElement extends BaseElement {
    type: 'text';
    content: string;
    style: TextStyle;
    placeholder?: string;
}

export interface ImageElement extends BaseElement {
    type: 'image';
    src: string;
    alt: string;
    style: ImageStyle;
    crop?: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
}

export interface ShapeElement extends BaseElement {
    type: 'shape';
    shapeType: 'rectangle' | 'circle' | 'triangle' | 'star' | 'arrow' | 'line';
    style: ShapeStyle;
    points?: number[]; // For custom shapes
}

export interface LineElement extends BaseElement {
    type: 'line';
    points: number[];
    style: ShapeStyle;
    lineCap: 'butt' | 'round' | 'square';
    lineJoin: 'bevel' | 'round' | 'miter';
}

export interface ChartElement extends BaseElement {
    type: 'chart';
    chartType: 'bar' | 'line' | 'pie' | 'doughnut';
    data: any;
    options: any;
}

export interface TableElement extends BaseElement {
    type: 'table';
    rows: number;
    columns: number;
    data: string[][];
    style: {
        headerBackground: string;
        cellBackground: string;
        borderColor: string;
        borderWidth: number;
        textStyle: TextStyle;
    };
}

export type SlideElement =
    | TextElement
    | ImageElement
    | ShapeElement
    | LineElement
    | ChartElement
    | TableElement;

export interface Slide {
    id: string;
    title: string;
    elements: SlideElement[];
    background: {
        type: 'color' | 'image' | 'gradient';
        value: string;
    };
    size: {
        width: number;
        height: number;
    };
    createdAt: string; 
    updatedAt: string; 
    thumbnail?: string;
}

export interface SlideTemplate {
    id: string;
    name: string;
    category: string;
    thumbnail: string;
    slide: Omit<Slide, 'id' | 'createdAt' | 'updatedAt'>;
}

export interface RealEstateProperty {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    price: number;
    bedrooms: number;
    bathrooms: number;
    squareFeet: number;
    propertyType: string;
    images: string[];
    description: string;
    features: string[];
    contactInfo: {
        name: string;
        phone: string;
        email: string;
        website: string;
        photo?: string;
        signature?: string;
    };
}

export interface PresentationSettings {
    theme: 'light' | 'dark' | 'auto';
    language: string;
    autoSave: boolean;
    gridSnap: boolean;
    showRulers: boolean;
    showGrid: boolean;
    gridSize: number;
    snapThreshold: number;
}

export interface SlideSettings {
    showGrid: boolean;
    showRulers: boolean;
    snapToGrid: boolean;
    gridSize: number;
    zoom: number;
}

export interface ExportOptions {
    format: 'pdf' | 'png' | 'jpg' | 'svg';
    quality: number;
    includeBackground: boolean;
    pages: 'all' | 'current' | number[];
    filename: string;
} 