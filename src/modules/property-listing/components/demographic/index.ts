// Main component
export { default as DemographicDashboard } from './DemographicDashboard';

// Sub-components
export { DemographicHeader } from './components/DemographicHeader';
export { DemographicCharts } from './components/DemographicCharts';
export { PopulationPyramid } from './components/PopulationPyramid';
export { RaceDistribution } from './components/RaceDistribution';
export { RaceLoadingSkeleton, AgeLoadingSkeleton } from './components/LoadingSkeletons';
export { ErrorState } from './components/ErrorState';

// Hooks
export { useDemographicData } from './hooks/useDemographicData';

// Types
export * from './types/demographic.types';

// Utils
export * from './utils/chartConfigs';
