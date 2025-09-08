import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Slide, SlideElement, SlideSettings, ExportOptions } from '@/modules/reports-slide/types/slideTypes';

export interface ReportsState {
    slides: Slide[];
    // When editing a server presentation
    presentationId?: string;
    presentationName?: string;
    s3VersionId?: string;
    currentSlideIndex: number;
    selectedElementIds: string[];
    clipboard: SlideElement | null;
    history: {
        past: Slide[][];
        future: Slide[][];
    };
    settings: SlideSettings;
    exportOptions: ExportOptions;
    isLoading: boolean;
    error: string | null;
}

const initialState: ReportsState = {
    slides: [
        {
            id: 'slide-1',
            title: 'Slide 1',
            elements: [],
            background: {
                type: 'color',
                value: '#ffffff',
            },
            size: {
                width: 1920,
                height: 1080,
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        }
    ],
    currentSlideIndex: 0,
    selectedElementIds: [],
    clipboard: null,
    history: {
        past: [],
        future: [],
    },
    settings: {
        showGrid: true,
        showRulers: true,
        snapToGrid: true,
        gridSize: 20,
        zoom: 1,
    },
    exportOptions: {
        format: 'png',
        quality: 0.9,
        includeBackground: true,
        pages: 'all',
        filename: 'presentation',
    },
    isLoading: false,
    error: null,
};

const reportsSlice = createSlice({
    name: 'reports',
    initialState,
    reducers: {
        // Slide management
        addSlide: (state, action: PayloadAction<Slide>) => {
            state.slides.push(action.payload);
            state.currentSlideIndex = state.slides.length - 1;
            state.history.past.push([...state.slides]);
            state.history.future = [];
        },
        deleteSlide: (state, action: PayloadAction<string>) => {
            const index = state.slides.findIndex(slide => slide.id === action.payload);
            if (index !== -1) {
                state.slides.splice(index, 1);
                if (state.slides.length === 0) {
                    state.slides.push({
                        id: 'slide-1',
                        title: 'Slide 1',
                        elements: [],
                        background: {
                            type: 'color',
                            value: '#ffffff',
                        },
                        size: {
                            width: 1920,
                            height: 1080,
                        },
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                    });
                }
                if (state.currentSlideIndex >= state.slides.length) {
                    state.currentSlideIndex = state.slides.length - 1;
                }
                state.history.past.push([...state.slides]);
                state.history.future = [];
            }
        },
        duplicateSlide: (state, action: PayloadAction<string>) => {
            const slideIndex = state.slides.findIndex(slide => slide.id === action.payload);
            if (slideIndex !== -1) {
                const originalSlide = state.slides[slideIndex];
                const newSlide: Slide = {
                    ...originalSlide,
                    id: `slide-${Date.now()}`,
                    title: `${originalSlide.title} (Copy)`,
                    elements: originalSlide.elements.map(element => ({
                        ...element,
                        id: `${element.id}-${Date.now()}`,
                    })),
                };
                state.slides.splice(slideIndex + 1, 0, newSlide);
                state.currentSlideIndex = slideIndex + 1;
                state.history.past.push([...state.slides]);
                state.history.future = [];
            }
        },
        setCurrentSlide: (state, action: PayloadAction<number>) => {
            state.currentSlideIndex = action.payload;
        },
        updateSlide: (state, action: PayloadAction<{ id: string; updates: Partial<Slide> }>) => {
            const slideIndex = state.slides.findIndex(slide => slide.id === action.payload.id);
            if (slideIndex !== -1) {
                state.slides[slideIndex] = { ...state.slides[slideIndex], ...action.payload.updates };
                state.history.past.push([...state.slides]);
                state.history.future = [];
            }
        },

        // Element management
        addElement: (state, action: PayloadAction<SlideElement>) => {
            console.log('📦 Redux: addElement called with:', action.payload);
            const currentSlide = state.slides[state.currentSlideIndex];
            if (currentSlide) {
                const newElement = action.payload;
                console.log('📦 Redux: Adding element to slide:', currentSlide.id, 'Element:', newElement.id);
                console.log('📦 Redux: Current elements count before add:', currentSlide.elements.length);
                currentSlide.elements.push(newElement);
                console.log('📦 Redux: Current elements count after add:', currentSlide.elements.length);
                // Automatically select the newly added element
                state.selectedElementIds = [newElement.id];
                state.history.past.push([...state.slides]);
                state.history.future = [];
            }
        },
        updateElement: (state, action: PayloadAction<{ id: string; updates: Partial<SlideElement> }>) => {
            const currentSlide = state.slides[state.currentSlideIndex];
            if (currentSlide) {
                const elementIndex = currentSlide.elements.findIndex(element => element.id === action.payload.id);
                if (elementIndex !== -1) {
                    currentSlide.elements[elementIndex] = {
                        ...(currentSlide.elements[elementIndex] as SlideElement),
                        ...(action.payload.updates as SlideElement),
                    } as SlideElement;
                    state.history.past.push([...state.slides]);
                    state.history.future = [];
                }
            }
        },
        deleteElement: (state, action: PayloadAction<string>) => {
            const currentSlide = state.slides[state.currentSlideIndex];
            if (currentSlide) {
                currentSlide.elements = currentSlide.elements.filter(element => element.id !== action.payload);
                state.selectedElementIds = state.selectedElementIds.filter(id => id !== action.payload);
                state.history.past.push([...state.slides]);
                state.history.future = [];
            }
        },
        duplicateElement: (state, action: PayloadAction<string>) => {
            const currentSlide = state.slides[state.currentSlideIndex];
            if (currentSlide) {
                const element = currentSlide.elements.find(el => el.id === action.payload);
                if (element) {
                    const cloned = JSON.parse(JSON.stringify(element)) as SlideElement;
                    const newElement: SlideElement = {
                        ...cloned,
                        id: `${element.id}-${Date.now()}`,
                        position: {
                            x: element.position.x + 20,
                            y: element.position.y + 20,
                        },
                    } as SlideElement;
                    currentSlide.elements.push(newElement);
                    state.history.past.push([...state.slides]);
                    state.history.future = [];
                }
            }
        },

        // Layer ordering for selected elements
        bringForwardSelected: (state) => {
            const currentSlide = state.slides[state.currentSlideIndex];
            if (!currentSlide) return;
            const ids = state.selectedElementIds;
            if (!ids || ids.length === 0) return;
            // Move each selected element one step forward (toward front/top)
            // Process from end to start to avoid double-moving
            for (let i = currentSlide.elements.length - 2; i >= 0; i--) {
                const a = currentSlide.elements[i];
                const b = currentSlide.elements[i + 1];
                // If a is selected and b is not, swap to move a forward
                if (ids.includes(a.id) && !ids.includes(b.id)) {
                    currentSlide.elements[i] = b;
                    currentSlide.elements[i + 1] = a;
                }
            }
            // Recompute zIndex sequentially
            currentSlide.elements.forEach((el, idx) => { (el as any).zIndex = idx + 1; });
            state.history.past.push([...state.slides]);
            state.history.future = [];
        },
        sendBackwardSelected: (state) => {
            const currentSlide = state.slides[state.currentSlideIndex];
            if (!currentSlide) return;
            const ids = state.selectedElementIds;
            if (!ids || ids.length === 0) return;
            // Move each selected element one step backward (toward back/bottom)
            // Process from start to end to avoid double-moving
            for (let i = 1; i < currentSlide.elements.length; i++) {
                const a = currentSlide.elements[i - 1];
                const b = currentSlide.elements[i];
                // If b is selected and a is not, swap to move b backward
                if (!ids.includes(a.id) && ids.includes(b.id)) {
                    currentSlide.elements[i - 1] = b;
                    currentSlide.elements[i] = a;
                }
            }
            currentSlide.elements.forEach((el, idx) => { (el as any).zIndex = idx + 1; });
            state.history.past.push([...state.slides]);
            state.history.future = [];
        },
        bringToFrontSelected: (state) => {
            const currentSlide = state.slides[state.currentSlideIndex];
            if (!currentSlide) return;
            const ids = state.selectedElementIds;
            if (!ids || ids.length === 0) return;
            const selected: SlideElement[] = [];
            const unselected: SlideElement[] = [];
            currentSlide.elements.forEach(el => {
                (ids.includes(el.id) ? selected : unselected).push(el);
            });
            currentSlide.elements = [...unselected, ...selected];
            currentSlide.elements.forEach((el, idx) => { (el as any).zIndex = idx + 1; });
            state.history.past.push([...state.slides]);
            state.history.future = [];
        },
        sendToBackSelected: (state) => {
            const currentSlide = state.slides[state.currentSlideIndex];
            if (!currentSlide) return;
            const ids = state.selectedElementIds;
            if (!ids || ids.length === 0) return;
            const selected: SlideElement[] = [];
            const unselected: SlideElement[] = [];
            currentSlide.elements.forEach(el => {
                (ids.includes(el.id) ? selected : unselected).push(el);
            });
            currentSlide.elements = [...selected, ...unselected];
            currentSlide.elements.forEach((el, idx) => { (el as any).zIndex = idx + 1; });
            state.history.past.push([...state.slides]);
            state.history.future = [];
        },

        // Selection management
        setSelectedElements: (state, action: PayloadAction<string[]>) => {
            state.selectedElementIds = action.payload;
        },
        clearSelection: (state) => {
            state.selectedElementIds = [];
        },

        // Clipboard management
        copyToClipboard: (state, action: PayloadAction<SlideElement>) => {
            state.clipboard = action.payload;
        },
        clearClipboard: (state) => {
            state.clipboard = null;
        },

        // History management
        undo: (state) => {
            if (state.history.past.length > 0) {
                const previousState = state.history.past[state.history.past.length - 1];
                state.history.future.push([...state.slides]);
                state.slides = previousState;
                state.history.past.pop();
            }
        },
        redo: (state) => {
            if (state.history.future.length > 0) {
                const nextState = state.history.future[state.history.future.length - 1];
                state.history.past.push([...state.slides]);
                state.slides = nextState;
                state.history.future.pop();
            }
        },

        // Settings management
        updateSettings: (state, action: PayloadAction<Partial<SlideSettings>>) => {
            state.settings = { ...state.settings, ...action.payload };
        },

        // Export options management
        updateExportOptions: (state, action: PayloadAction<Partial<ExportOptions>>) => {
            state.exportOptions = { ...state.exportOptions, ...action.payload };
        },

        // Loading states
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },

        // Reset state
        resetReports: () => initialState,

        // Server integration helpers
        loadFromServer: (state, action: PayloadAction<{ presentationId: string; s3VersionId: string; slides: Slide[] }>) => {
            const prevIndex = state.currentSlideIndex;
            state.presentationId = action.payload.presentationId;
            state.s3VersionId = action.payload.s3VersionId;
            state.slides = action.payload.slides;
            // Preserve current slide index if still valid; fallback to first slide
            if (prevIndex >= 0 && prevIndex < state.slides.length) {
                state.currentSlideIndex = prevIndex;
            } else {
                state.currentSlideIndex = 0;
            }
            state.history.past = [];
            state.history.future = [];
        },
        setServerVersion: (state, action: PayloadAction<string>) => {
            state.s3VersionId = action.payload;
        },
        setPresentationMeta: (state, action: PayloadAction<{ presentationId: string; s3VersionId: string; presentationName: string }>) => {
            state.presentationId = action.payload.presentationId;
            state.s3VersionId = action.payload.s3VersionId;
            state.presentationName = action.payload.presentationName;
        },
    },
});

export const {
    addSlide,
    deleteSlide,
    duplicateSlide,
    setCurrentSlide,
    updateSlide,
    addElement,
    updateElement,
    deleteElement,
    duplicateElement,
    bringForwardSelected,
    sendBackwardSelected,
    bringToFrontSelected,
    sendToBackSelected,
    setSelectedElements,
    clearSelection,
    copyToClipboard,
    clearClipboard,
    undo,
    redo,
    updateSettings,
    updateExportOptions,
    setLoading,
    setError,
    resetReports,
    loadFromServer,
    setServerVersion,
    setPresentationMeta,
} = reportsSlice.actions;

export default reportsSlice.reducer; 