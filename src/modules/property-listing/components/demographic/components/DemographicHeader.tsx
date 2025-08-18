import React from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import type { DemographicData } from '../types/demographic.types';
import { useTheme } from '../../../../../components/theme-provider';
import { useMediaQuery } from '../../../../../hooks/useMediaQuery';
import { 
  formatCurrency,
  getBurdenChartData,
  getBurdenChartOptions,
  getIncomeChartData,
  getIncomeChartOptions,
  getUnemploymentGaugeData,
  getUnemploymentGaugeOptions
} from '../utils/chartConfigs';

interface DemographicHeaderProps {
  data: DemographicData;
}

export const DemographicHeader: React.FC<DemographicHeaderProps> = ({ data }) => {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const isLargeScreen = useMediaQuery('(min-width: 1024px)');
  const isMediumScreen = useMediaQuery('(min-width: 768px)');
  
  const themeClasses = {
    background: isDarkMode ? 'bg-gray-800' : 'bg-white',
    border: isDarkMode ? 'border-gray-700' : 'border-[#ECEDF3]',
    text: isDarkMode ? 'text-gray-100' : 'text-[#121521]',
    textSecondary: isDarkMode ? 'text-gray-300' : 'text-[#6c757d]',
    textMuted: isDarkMode ? 'text-gray-400' : 'text-[#2c3e50]',
    locationBg: isDarkMode ? 'bg-gray-700' : 'bg-[#F2F2F7]',
    cardBg: isDarkMode ? 'bg-gray-800' : 'bg-white',
  };

  const ownerBurdenChartData = getBurdenChartData(data, true, isDarkMode);
  const renterBurdenChartData = getBurdenChartData(data, false, isDarkMode);
  const burdenChartOptions = getBurdenChartOptions(isDarkMode);
  const incomeChartData = getIncomeChartData(data, isDarkMode);
  const incomeChartOptions = getIncomeChartOptions(isDarkMode);
  const unemploymentGaugeData = getUnemploymentGaugeData(data, isDarkMode);
  const unemploymentGaugeOptions = getUnemploymentGaugeOptions(isDarkMode);

  // Responsive grid configuration
  const getGridCols = () => {
    if (isLargeScreen) return 'grid-cols-4'; // 4 columns on large screens (≥1024px)
    if (isMediumScreen) return 'grid-cols-2'; // 2 columns on medium screens (≥768px)
    return 'grid-cols-1'; // 1 column on small screens (<768px)
  };

  // Responsive chart sizes
  const getChartSize = () => {
    if (isLargeScreen) return 'w-[120px] h-[120px]';
    if (isMediumScreen) return 'w-[100px] h-[100px]';
    return 'w-[80px] h-[80px]';
  };

  const getUnemploymentChartSize = () => {
    if (isLargeScreen) return 'w-[200px] h-[120px]';
    if (isMediumScreen) return 'w-[160px] h-[100px]';
    return 'w-[140px] h-[80px]';
  };

  return (
    <header className={`flex flex-col lg:flex-row p-4 items-stretch rounded-2xl border-1 border-solid gap-4 ${themeClasses.cardBg} ${themeClasses.border}`}>
      {/* Title and Location Section */}
      <div className={`flex flex-col justify-between ${isLargeScreen ? 'lg:w-auto' : 'w-full'}`}>
        <div className="flex flex-col gap-8">
          <p className={`text-2xl font-medium ${themeClasses.text}`}>Demographic Overview</p>
          <p className={`${themeClasses.locationBg} rounded-full text-center py-3 px-5 text-2xl font-medium ${themeClasses.text}`}>
            Scottsdale, AZ 85258
          </p>
        </div>
      </div>

      {/* Charts Grid - Responsive columns based on screen size */}
      <div className={`grid ${getGridCols()} gap-4 flex-1`}>
        {/* Median Home Value */}
        <div className={`${themeClasses.border} ${themeClasses.cardBg} rounded-2xl border-1 border-solid p-2 px-4 ${themeClasses.text} font-normal ${isLargeScreen ? 'min-w-[290px]' : 'w-full'}`}>
          <div className={`font-medium text-base mb-2 ${themeClasses.text}`}>Median Home Value</div>
          <div className="flex items-center self-start gap-4 justify-around">
            <div className={`text-l ${themeClasses.text}`} id="medianHomeValue">
              {formatCurrency(data.housing_data.costs.median_home_value)}
            </div>
            <div className={`relative ${getChartSize()}`}>
              <Doughnut data={ownerBurdenChartData} options={burdenChartOptions} />
              <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center text-sm font-medium ${themeClasses.textMuted}`}>
                Owner<br />
                <span id="ownerCostBurden">{data.housing_data.costs.owner_cost_burden}%</span>
              </div>
            </div>
            <div className="flex items-center text-green-500" id="medianHomePercentageIncrease">
              ↑ <span className="ml-1.5 text-green-500">{data.housing_data.costs.median_home_percentage_increase.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Median Rent */}
        <div className={`${themeClasses.border} ${themeClasses.cardBg} rounded-2xl border-1 border-solid p-2 px-4 ${themeClasses.text} font-normal ${isLargeScreen ? 'min-w-[290px]' : 'w-full'}`}>
          <div className={`font-medium text-base mb-2 ${themeClasses.text}`}>Median Rent</div>
          <div className="flex items-center" style={{ gap: '16px', justifyContent: 'space-around' }}>
            <div className={`text-l ${themeClasses.text}`} id="rentValue">
              {formatCurrency(data.housing_data.costs.median_rent)}
            </div>
            <div className={`relative ${getChartSize()}`}>
              <Doughnut data={renterBurdenChartData} options={burdenChartOptions} />
              <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center text-sm font-medium ${themeClasses.textMuted}`}>
                Renter<br />
                <span id="renterCostBurden">{data.housing_data.costs.renter_cost_burden}%</span>
              </div>
            </div>
            <div className="flex items-center text-green-500" id="medianRentPercentageIncrease">
              ↑ <span className="ml-1.5 text-green-500">{data.housing_data.costs.median_rent_percentage_increase.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Income Distribution */}
        <div className={`${themeClasses.border} ${themeClasses.cardBg} rounded-2xl border-1 border-solid p-2 px-4 ${themeClasses.text} font-normal ${isLargeScreen ? 'min-w-[290px]' : 'w-full'}`}>
          <div className={`font-medium text-base mb-2 ${themeClasses.text}`}>Income Distribution</div>
          <div className="h-[132px] relative">
            <Bar data={incomeChartData} options={incomeChartOptions} />
          </div>
        </div>

        {/* Unemployment Rate */}
        <div className={`${themeClasses.border} ${themeClasses.cardBg} rounded-2xl border-1 border-solid p-2 px-4 ${themeClasses.text} font-normal ${isLargeScreen ? 'min-w-[290px]' : 'w-full'}`}>
          <h3 className={`font-medium text-base mb-2 ${themeClasses.text}`}>Unemployment Rate</h3>
          <div className={`relative ${getUnemploymentChartSize()} mx-auto`}>
            <Doughnut data={unemploymentGaugeData} options={unemploymentGaugeOptions} />
            <div className={`absolute top-[65%] left-1/2 transform -translate-x-1/2 text-2xl font-bold ${themeClasses.textMuted}`} id="unemploymentValue">
              {data.economic_data.unemployment.rate}%
            </div>
            <div className={`absolute top-[90%] left-1/2 transform -translate-x-1/2 text-xs ${themeClasses.textSecondary}`}>Unemployment</div>
          </div>
        </div>
      </div>
    </header>
  );
};
