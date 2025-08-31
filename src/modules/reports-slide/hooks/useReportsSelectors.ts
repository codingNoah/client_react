import { useAppSelector } from '@/redux/hook';
import type { Slide } from '../types/slideTypes';

export const useSlides = (): Slide[] => useAppSelector((s) => s.reports.slides);
export const useCurrentSlideIndex = (): number => useAppSelector((s) => s.reports.currentSlideIndex);
export const useSelectedElementIds = (): string[] => useAppSelector((s) => s.reports.selectedElementIds);
export const useSettings = () => useAppSelector((s) => s.reports.settings);
export const usePresentationMeta = () =>
  useAppSelector((s) => ({
    presentationId: s.reports.presentationId,
    presentationName: s.reports.presentationName,
    s3VersionId: s.reports.s3VersionId,
  }));

