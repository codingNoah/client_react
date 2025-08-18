import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
  RadialLinearScale,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
  RadialLinearScale
);

// Import components
import { DemographicHeader } from './components/DemographicHeader';
import { DemographicCharts } from './components/DemographicCharts';
import { RaceDistribution } from './components/RaceDistribution';
import { PopulationPyramid } from './components/PopulationPyramid';
import { RaceLoadingSkeleton, AgeLoadingSkeleton } from './components/LoadingSkeletons';
import { ErrorState } from './components/ErrorState';

// Import hooks and types
import { useDemographicData } from './hooks/useDemographicData';
import { useTheme } from '../../../../components/theme-provider';

const DemographicDashboard: React.FC = () => {
  const { data, showSkeletons, showErrors, loadDemographicData } = useDemographicData();
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  const themeClasses = {
    background: isDarkMode ? '' : 'bg-white',
    border: isDarkMode ? 'border-gray-700' : 'border-[#ECEDF3]',
    cardBg: isDarkMode ? 'bg-gray-800' : 'bg-white',
    text: isDarkMode ? 'text-gray-100' : 'text-[#121521]',
    textSecondary: isDarkMode ? 'text-gray-300' : 'text-[#6c757d]',
    skeleton: isDarkMode ? 'from-gray-800 via-gray-700 to-gray-800' : 'from-[#f0f0f0] via-[#e0e0e0] to-[#f0f0f0]',
  };

  if (!data) {
    return <div className={`${themeClasses.background} ${themeClasses.text} flex items-center justify-center h-full`}>Loading...</div>;
  }

  return (
    <>
      {/* Tooltip element for population pyramid */}
      <div id="population-tooltip" className="population-tooltip"></div>

      <div className={`grid gap-5 ${themeClasses.background}`} style={{
        '--tw-animate-shimmer': 'shimmer 1.5s infinite',
        '--tw-bg-shimmer': `linear-gradient(90deg, ${isDarkMode ? '#374151 25%, #4B5563 50%, #374151 75%' : '#f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%'})`,
        '--tw-bg-shimmer-size': '200% 100%'
      } as React.CSSProperties}>
        
        <style>{`
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
        `}</style>

        {/* Header Section */}
        <DemographicHeader data={data} />

        {/* Main Content */}
        <main className="flex flex-wrap gap-4">
          <div className="flex flex-col self-start gap-4 w-[59%]">
            {/* Population Trends Chart */}
            <DemographicCharts data={data} />

            {/* Race Distribution Section */}
            <section className={`${themeClasses.border} ${themeClasses.cardBg} rounded-2xl border-1 border-solid p-4 relative`}>
              {showSkeletons ? (
                <RaceLoadingSkeleton />
              ) : showErrors ? (
                <ErrorState 
                  message="Failed to load race data" 
                  onRetry={loadDemographicData}
                />
              ) : (
                <RaceDistribution data={data} />
              )}
            </section>
          </div>

          {/* Population by Age Section */}
          <section className={`${themeClasses.border} ${themeClasses.cardBg} rounded-2xl border-1 border-solid p-4 relative flex-grow`}>
            <h2 className={`text-xl font-medium ${themeClasses.text} text-start`}>Population by Age</h2>

            {showSkeletons ? (
              <AgeLoadingSkeleton />
            ) : showErrors ? (
              <ErrorState 
                message="Failed to load age data" 
                onRetry={loadDemographicData}
              />
            ) : (
              <PopulationPyramid data={data} />
            )}
          </section>
        </main>
      </div>
    </>
  );
};

export default DemographicDashboard;
