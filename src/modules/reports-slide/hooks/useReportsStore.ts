import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { useMemo } from 'react';
import {
    addSlide,
    deleteSlide,
    duplicateSlide,
    setCurrentSlide,
    updateSlide,
    addElement,
    updateElement,
    deleteElement,
    duplicateElement,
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
    bringForwardSelected,
    sendBackwardSelected,
    bringToFrontSelected,
    sendToBackSelected,
    setServerVersion,
    setPresentationMeta,
} from '@/redux/api/reports/reportsSlice';
import type { Slide, SlideElement, SlideSettings, ExportOptions } from '../types/slideTypes';

export const useReportsStore = () => {
    const dispatch = useAppDispatch();
    const reportsState = useAppSelector((state) => state.reports);

    return useMemo(() => ({
        // State
        ...reportsState,

        // Slide actions
        addSlide: (slide: Slide) => dispatch(addSlide(slide)),
        deleteSlide: (slideId: string) => dispatch(deleteSlide(slideId)),
        duplicateSlide: (slideId: string) => dispatch(duplicateSlide(slideId)),
        setCurrentSlide: (index: number) => dispatch(setCurrentSlide(index)),
        updateSlide: (id: string, updates: Partial<Slide>) => dispatch(updateSlide({ id, updates })),

        // Element actions
        addElement: (element: SlideElement) => dispatch(addElement(element)),
        updateElement: (id: string, updates: Partial<SlideElement>) => dispatch(updateElement({ id, updates })),
        deleteElement: (elementId: string) => dispatch(deleteElement(elementId)),
        duplicateElement: (elementId: string) => dispatch(duplicateElement(elementId)),

        // Selection actions
        setSelectedElements: (elementIds: string[]) => dispatch(setSelectedElements(elementIds)),
        clearSelection: () => dispatch(clearSelection()),
        bringForwardSelected: () => dispatch(bringForwardSelected()),
        sendBackwardSelected: () => dispatch(sendBackwardSelected()),
        bringToFrontSelected: () => dispatch(bringToFrontSelected()),
        sendToBackSelected: () => dispatch(sendToBackSelected()),

        // Clipboard actions
        copyToClipboard: (element: SlideElement) => dispatch(copyToClipboard(element)),
        clearClipboard: () => dispatch(clearClipboard()),

        // History actions
        undo: () => dispatch(undo()),
        redo: () => dispatch(redo()),

        // Settings actions
        updateSettings: (settings: Partial<SlideSettings>) => dispatch(updateSettings(settings)),

        // Export actions
        updateExportOptions: (options: Partial<ExportOptions>) => dispatch(updateExportOptions(options)),

        // Loading actions
        setLoading: (loading: boolean) => dispatch(setLoading(loading)),
        setError: (error: string | null) => dispatch(setError(error)),

        // Reset action
        resetReports: () => dispatch(resetReports()),

        // Server meta helpers
        setServerVersion: (version: string) => dispatch(setServerVersion(version)),
        setPresentationMeta: (meta: { presentationId: string; s3VersionId: string, presentationName: string }) => dispatch(setPresentationMeta(meta)),
    }), [dispatch, reportsState]);
}; 