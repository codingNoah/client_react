import React from 'react';
import { Line } from 'react-chartjs-2';
import type { DemographicData } from '../types/demographic.types';
import { useTheme } from '../../../../../components/theme-provider';
import { formatNumber, getPopulationTrendsData, getPopulationTrendsOptions } from '../utils/chartConfigs';

interface DemographicChartsProps {
  data: DemographicData;
}

export const DemographicCharts: React.FC<DemographicChartsProps> = ({ data }) => {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const themeClasses = {
    text: isDarkMode ? 'text-gray-100' : 'text-[#121521]',
    textSecondary: isDarkMode ? 'text-gray-300' : 'text-[#6c757d]',
    border: isDarkMode ? 'border-gray-700' : 'border-[#ECEDF3]',
    cardBg: isDarkMode ? 'bg-gray-800' : 'bg-white',
  };

  const populationTrendsData = getPopulationTrendsData(data, isDarkMode);
  const populationTrendsOptions = getPopulationTrendsOptions(isDarkMode);

  return (
    <section className={`${themeClasses.border} ${themeClasses.cardBg} rounded-2xl border-1 border-solid p-4`}>
      <div className="flex items-center relative">
        <div className={`text-xl font-normal ${themeClasses.textSecondary}`}>Population:</div>
        <div className={`text-3xl font-semibold ${themeClasses.text} ml-2`} id="totalPopulation">
          {formatNumber(data.total_population)}
        </div>
      </div>
      <div>
        <div className="h-[300px] relative">
          {(() => {
            const fixedOptions = {
              ...populationTrendsOptions,
              scales: {
                ...(populationTrendsOptions as any).scales,
                x: {
                  ...((populationTrendsOptions as any).scales?.x || {}),
                  type: 'category' as const,
                },
                y1: {
                  ...((populationTrendsOptions as any).scales?.y1 || {}),
                  type: 'linear' as const,
                  position: 'left' as const,
                },
                y2: {
                  ...((populationTrendsOptions as any).scales?.y2 || {}),
                  type: 'linear' as const,
                  position: 'right' as const,
                },
              },
            } as const;

            return <Line data={populationTrendsData} options={fixedOptions} />;
          })()}
        </div>
      </div>
    </section>
  );
};
