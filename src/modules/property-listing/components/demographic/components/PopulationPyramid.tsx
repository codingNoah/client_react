import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import type { DemographicData } from '../types/demographic.types';
import { useTheme } from '../../../../../components/theme-provider';
import { formatNumber } from '../utils/chartConfigs';
import { getGenderChartData, getGenderChartOptions } from '../utils/chartConfigs';

interface PopulationPyramidProps {
  data: DemographicData;
}

export const PopulationPyramid: React.FC<PopulationPyramidProps> = ({ data }) => {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  const themeClasses = {
    text: isDarkMode ? 'text-gray-100' : 'text-[#121521]',
    textSecondary: isDarkMode ? 'text-gray-300' : 'text-[#6c757d]',
    textMuted: isDarkMode ? 'text-gray-400' : 'text-[#2c3e50]',
    ageBg: isDarkMode ? 'bg-gray-600' : 'bg-[#D3D3DE]',
    ageBorder: isDarkMode ? 'border-gray-500' : 'border-[#e9ecef]',
  };

  const genderChartData = getGenderChartData(data, isDarkMode);
  const genderChartOptions = getGenderChartOptions(isDarkMode);

  const renderPopulationPyramid = (): React.ReactElement => {
    const maxPopulation = Math.max(...data.age_data.map(d => Math.max(d.male, d.female)));

    return (
      <div className="flex flex-col items-stretch">
        <div className={`text-center text-sm font-semibold ${themeClasses.textSecondary} flex justify-center gap-[61px]`}>
          <div className={`flex items-center gap-2 text-sm ${themeClasses.textSecondary} mr-[-2px] ml-[17px]`}>
            <span>Male</span>
            <span className="w-4 h-4 rounded bg-[#26B6EA]"></span>
          </div>
          <div className={`flex items-center gap-2 text-sm ${themeClasses.textSecondary} mr-[-2px] ml-[17px]`}>
            <span className="w-4 h-4 rounded bg-[#ED479A]"></span>
            <span>Female</span>
          </div>
        </div>
        <span className={`text-center leading-4 ${themeClasses.textSecondary}`}>Age</span>
        <div id="pyramidContainer">
          {data.age_data.map((ageData, index) => {
            const maleWidth = (ageData.male / maxPopulation) * 100;
            const femaleWidth = (ageData.female / maxPopulation) * 100;

            return (
              <div key={index} className="flex items-center h-[28.5px]">
                <div className="flex-1 flex justify-end items-center">
                  <div 
                    className="h-[21px] flex items-center justify-end text-white text-[11px] font-medium rounded-l-md relative min-w-[40px] px-4 transition-all duration-300 ease-in-out bg-[#26B6EA] hover:scale-105 hover:shadow-lg hover:z-10 hover:bg-[#4a9bd1]" 
                    style={{ width: `${maleWidth}%` }}
                    title={`Male (Age ${ageData.age}): ${formatNumber(ageData.male)}`}
                  >
                    {formatNumber(ageData.male)}
                  </div>
                </div>
                <div className={`w-[45px] text-center text-xs font-medium ${themeClasses.textMuted} ${themeClasses.ageBg} border ${themeClasses.ageBorder}`}>
                  {ageData.age}
                </div>
                <div className="flex-1 flex justify-start items-center">
                  <div 
                    className="h-[21px] flex items-center justify-start text-white text-[11px] font-medium rounded-r-md relative min-w-[40px] px-4 transition-all duration-300 ease-in-out bg-[#ED479A] hover:scale-105 hover:shadow-lg hover:z-10 hover:bg-[#d81159]" 
                    style={{ width: `${femaleWidth}%` }}
                    title={`Female (Age ${ageData.age}): ${formatNumber(ageData.female)}`}
                  >
                    {formatNumber(ageData.female)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div id="ageContent">
      {renderPopulationPyramid()}

      <div className="flex justify-center items-center">
        <div className="flex flex-col items-center">
          <span id="malePopulation" className={`text-l ${themeClasses.text}`}>
            {formatNumber(data.male_population)}
          </span>
          <span id="malePercentage" className={`mt-1 text-sm font-medium ${themeClasses.textMuted}`}>
            {data.gender_data.male}%
          </span>
        </div>
        <div className="h-[32px] w-[77px]">
          <Doughnut data={genderChartData} options={genderChartOptions} />
        </div>
        <div className="flex flex-col items-center">
          <span id="femalePopulation" className={`text-l ${themeClasses.text}`}>
            {formatNumber(data.female_population)}
          </span>
          <span id="femalePercentage" className={`mt-1 text-sm font-medium ${themeClasses.textMuted}`}>
            {data.gender_data.female}%
          </span>
        </div>
      </div>
    </div>
  );
};
