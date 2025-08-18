import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import type { DemographicData } from '../types/demographic.types';
import { useTheme } from '../../../../../components/theme-provider';
import { useMediaQuery } from '../../../../../hooks/useMediaQuery';
import { 
  getRaceChartData, 
  getRaceChartOptions, 
  getSortedRaceColors,
  formatNumber 
} from '../utils/chartConfigs';

interface RaceDistributionProps {
  data: DemographicData;
}

export const RaceDistribution: React.FC<RaceDistributionProps> = ({ data }) => {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const isMediumScreen = useMediaQuery('(min-width: 768px)');
  
  const themeClasses = {
    text: isDarkMode ? 'text-gray-100' : 'text-[#121521]',
    textSecondary: isDarkMode ? 'text-gray-300' : 'text-[#6c757d]',
    textMuted: isDarkMode ? 'text-gray-400' : 'text-[#2c3e50]',
    border: isDarkMode ? 'border-gray-700' : 'border-[#ECEDF3]',
    tableHeaderBg: isDarkMode ? 'bg-gray-700' : 'bg-[#F2F2F7]',
    tableHeaderBorder: isDarkMode ? 'border-gray-600' : 'border-[#ECEDF3]',
    tableRowBg: isDarkMode ? 'bg-gray-800' : 'bg-white',
    tableRowBorder: isDarkMode ? 'border-gray-600' : 'border-[#ECEDF3]',
    tableRowHover: isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50',
  };

  const raceChartData = getRaceChartData(data, isDarkMode);
  const raceChartOptions = getRaceChartOptions(isDarkMode);
  const raceColors = getSortedRaceColors(isDarkMode);

  // Sort race data by population (descending)
  const sortedRaceData = [...data.race_data].sort((a, b) => b.population - a.population);

  const renderRaceLegend = () => (
    <div className="flex flex-col gap-2">
      {sortedRaceData.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <div 
            className="w-3 h-3 rounded-full" 
            style={{ backgroundColor: raceColors[index % raceColors.length] }}
          ></div>
          <span className={`text-sm ${themeClasses.textSecondary}`}>
            {item.race}: {formatNumber(item.population)}
          </span>
        </div>
      ))}
    </div>
  );

  const renderRaceTable = () => (
    <div className={`rounded-2xl overflow-clip border ${themeClasses.border} flex-grow`}>
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className={`text-left py-2 px-3 text-[11px] font-semibold ${themeClasses.textSecondary} border-b ${themeClasses.tableHeaderBorder} ${themeClasses.tableHeaderBg}`}>Race</th>
            <th className={`text-left py-2 px-3 text-[11px] font-semibold ${themeClasses.textSecondary} border-b ${themeClasses.tableHeaderBorder} ${themeClasses.tableHeaderBg}`}>Percentage</th>
            <th className={`text-left py-2 px-3 text-[11px] font-semibold ${themeClasses.textSecondary} border-b ${themeClasses.tableHeaderBorder} ${themeClasses.tableHeaderBg}`}>Population</th>
          </tr>
        </thead>
        <tbody id="raceTableBody">
          {sortedRaceData.map((item, index) => (
            <tr key={index} className={`${themeClasses.tableRowHover} ${index % 2 === 1 ? themeClasses.tableRowBg : ''}`}>
              <td className={`py-2 px-3 text-[11px] ${themeClasses.textMuted} border-b ${themeClasses.tableRowBorder} text-start`}>{item.race}</td>
              <td className={`py-2 px-3 text-[11px] ${themeClasses.textMuted} border-b ${themeClasses.tableRowBorder} text-start`}>
                {item.percentage.toFixed(1)}%
              </td>
              <td className={`py-2 px-3 text-[11px] ${themeClasses.textMuted} border-b ${themeClasses.tableRowBorder} text-start`}>
                {formatNumber(item.population)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  // Responsive layout configuration
  const getLayoutClasses = () => {
    if (isMediumScreen) {
      // Medium screens and up: Original horizontal layout
      return {
        container: "grid grid-cols-2 gap-4",
        topRow: "col-span-2 flex items-center",
        chartSection: "col-span-1",
        tableSection: "col-span-2"
      };
    } else {
      // Small screens: 2-row layout
      return {
        container: "flex flex-col gap-4",
        topRow: "grid grid-cols-2 gap-4 items-start",
        chartSection: "flex justify-center relative w-full",
        tableSection: "w-full"
      };
    }
  };

  const layout = getLayoutClasses();

  return (
    <div id="raceContent" className={layout.container}>
      {/* Top Row: Legend + Chart (2 columns on small screens, horizontal on medium+) */}
      <div className={layout.topRow}>
        <div className="flex flex-col self-start gap-4">
          <h2 className={`text-xl font-medium ${themeClasses.text} text-start`}>Population by Race</h2>
          {renderRaceLegend()}
        </div>
        <div className={layout.chartSection}>
          <Doughnut data={raceChartData} options={raceChartOptions} />
        </div>
      </div>
      
      {/* Bottom Row: Table (1 column on small screens, inline on medium+) */}
      <div className={layout.tableSection}>
        {renderRaceTable()}
      </div>
    </div>
  );
};
