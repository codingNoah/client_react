import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import type { DemographicData } from '../types/demographic.types';
import { useTheme } from '../../../../../components/theme-provider';
import { formatNumber, getSortedRaceColors } from '../utils/chartConfigs';
import { getRaceChartData, getRaceChartOptions } from '../utils/chartConfigs';

interface RaceDistributionProps {
  data: DemographicData;
}

export const RaceDistribution: React.FC<RaceDistributionProps> = ({ data }) => {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  const themeClasses = {
    text: isDarkMode ? 'text-gray-100' : 'text-[#121521]',
    textSecondary: isDarkMode ? 'text-gray-300' : 'text-[#6c757d]',
    textMuted: isDarkMode ? 'text-gray-400' : 'text-[#2c3e50]',
    border: isDarkMode ? 'border-gray-700' : 'border-[#ECEDF3]',
    tableHeaderBg: isDarkMode ? 'bg-gray-700' : 'bg-[#F2F2F7]',
    tableHeaderBorder: isDarkMode ? 'border-gray-600' : 'border-[#e9ecef]',
    tableRowBg: isDarkMode ? 'bg-gray-800' : 'bg-[#f8f9fa]',
    tableRowHover: isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-[#f8f9fa]',
    tableRowBorder: isDarkMode ? 'border-gray-700' : 'border-[#f8f9fa]',
  };

  const raceChartData = getRaceChartData(data, isDarkMode);
  const raceChartOptions = getRaceChartOptions(isDarkMode);

  const renderRaceLegend = (): React.ReactElement => {
    const sortedRaceData = [...data.race_data].sort((a, b) => b.percentage - a.percentage);
    const raceColors = getSortedRaceColors(isDarkMode);

    return (
      <div className={`grid grid-cols-1 gap-2 text-[11px] flex-grow ${themeClasses.textSecondary}`} id="raceLegend">
        {sortedRaceData.map((item, index) => (
          <div key={index} className="flex items-center gap-1">
            <span 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: raceColors[index] }}
            ></span>
            <span>{item.race} ({item.percentage}%)</span>
          </div>
        ))}
      </div>
    );
  };

  const renderRaceTable = (): React.ReactElement => {
    const sortedRaceData = [...data.race_data].sort((a, b) => b.percentage - a.percentage);

    return (
      <div className={`rounded-2xl overflow-clip border ${themeClasses.border} flex-grow`}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className={`text-left py-2 px-3 text-[11px] font-semibold ${themeClasses.textSecondary} border-b ${themeClasses.tableHeaderBorder} ${themeClasses.tableHeaderBg}`}>Population</th>
              <th className={`text-left py-2 px-3 text-[11px] font-semibold ${themeClasses.textSecondary} border-b ${themeClasses.tableHeaderBorder} ${themeClasses.tableHeaderBg}`}>Race</th>
              <th className={`text-left py-2 px-3 text-[11px] font-semibold ${themeClasses.textSecondary} border-b ${themeClasses.tableHeaderBorder} ${themeClasses.tableHeaderBg}`}>% of Total</th>
            </tr>
          </thead>
          <tbody id="raceTableBody">
            {sortedRaceData.map((item, index) => (
              <tr key={index} className={`${themeClasses.tableRowHover} ${index % 2 === 1 ? themeClasses.tableRowBg : ''}`}>
                <td className={`py-2 px-3 text-[11px] ${themeClasses.textMuted} border-b ${themeClasses.tableRowBorder} text-start`}>{item.race}</td>
                <td className={`py-2 px-3 text-[11px] ${themeClasses.textMuted} border-b ${themeClasses.tableRowBorder} text-center`}>{formatNumber(item.population)}</td>
                <td className={`py-2 px-3 text-[11px] ${themeClasses.textMuted} border-b ${themeClasses.tableRowBorder} text-center`}>{item.percentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div id="raceContent" className="flex items-center">
      <div className="flex flex-col self-start gap-4">
        <h2 className={`text-xl font-medium ${themeClasses.text} text-start`}>Population by Race</h2>
        {renderRaceLegend()}
      </div>
      <div className="flex justify-center relative w-[250px]">
        <Doughnut data={raceChartData} options={raceChartOptions} />
      </div>
      {renderRaceTable()}
    </div>
  );
};
