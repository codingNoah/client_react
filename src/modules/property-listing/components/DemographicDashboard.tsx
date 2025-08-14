import React, { useState, useEffect } from 'react';
import { demographicData } from '../lib/data';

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
import {
  Line,
  Doughnut,
  Bar,
} from 'react-chartjs-2';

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

// Type definitions
interface GenderData {
  male: number;
  female: number;
}

interface UnemploymentData {
  rate: number;
}

interface IncomeDistribution {
  [key: string]: number;
}

interface EconomicData {
  unemployment: UnemploymentData;
  income: {
    distribution: IncomeDistribution;
  };
}

interface HousingCosts {
  median_home_value: number;
  median_rent: number;
  owner_cost_burden: number;
  renter_cost_burden: number;
  median_home_percentage_increase: number;
  median_rent_percentage_increase: number;
}

interface HousingData {
  costs: HousingCosts;
}

interface RaceDataItem {
  race: string;
  population: number;
  percentage: number;
}

interface AgeDataItem {
  age: string;
  male: number;
  female: number;
}

interface PopulationTrends {
  years: string[];
  population: number[];
  growth_rate: (number | null)[];
  acceleration: (number | null)[];
}

interface DemographicData {
  total_population: number;
  male_population: number;
  female_population: number;
  gender_data: GenderData;
  economic_data: EconomicData;
  housing_data: HousingData;
  race_data: RaceDataItem[];
  age_data: AgeDataItem[];
  population_trends: PopulationTrends;
}

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

const DemographicDashboard: React.FC = () => {
  // State management
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [data, setData] = useState<DemographicData | null>(null);
  const [showContent, setShowContent] = useState<boolean>(false);
  const [showSkeletons, setShowSkeletons] = useState<boolean>(true);
  const [showErrors, setShowErrors] = useState<boolean>(false);

  // Color palette
  const COLORS = {
    primary: '#4285F4',
    secondary: '#EA4335',
    success: '#34A853',
    warning: '#FBBC05',
    male: '#5dade2',
    female: '#e91e63',
    palette: ['#4285F4', '#EA4335', '#34A853', '#FBBC05', '#9C27B0', '#00BCD4', '#FF9800']
  };

  const SORTED_RACE_COLORS = [
    "#0088FF", "#00C3D0", "#34C759", "#6155F5",
    "#00C8B3", "#FF8D29", "#FFCC00", "#FF8D28"
  ];

  // Load data on component mount
  useEffect(() => {
    loadDemographicData();
  }, []);

  // Main data loading function
  const loadDemographicData = (): void => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      setShowSkeletons(true);
      setShowContent(false);
      setShowErrors(false);

      // Use the imported data directly
      setData(demographicData);
      setShowSkeletons(false);
      setShowContent(true);
    } catch (error) {
      console.error('Error loading demographic data:', error);
      setShowErrors(true);
      setShowSkeletons(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Utility functions
  const formatNumber = (num: number): string => {
    return num.toLocaleString();
  };

  const formatCurrency = (num: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num);
  };

  // Chart configurations
  const genderChartData = {
    labels: ['Female', 'Male'],
    datasets: [{
      data: data ? [data.gender_data.female, data.gender_data.male] : [0, 0],
      backgroundColor: [COLORS.secondary, COLORS.primary],
      borderWidth: 0,
      hoverOffset: 0
    }]
  };

  const genderChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    rotation: 0,
    events: [],
    cutout: '70%',
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: { enabled: false }
    },
    hover: { mode: undefined }
  };

  const unemploymentGaugeData = {
    datasets: [{
      data: data ? [data.economic_data.unemployment.rate, 12 - data.economic_data.unemployment.rate] : [0, 12],
      backgroundColor: data && data.economic_data.unemployment.rate >= 8 ? COLORS.secondary : 
                     data && data.economic_data.unemployment.rate >= 4 ? COLORS.warning : COLORS.success,
      borderWidth: 0,
      cutout: '80%',
      circumference: 180,
      rotation: 270
    }]
  };

  const unemploymentGaugeOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '80%',
    circumference: 180,
    rotation: 270,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false }
    }
  };

  const incomeChartData = {
    labels: data ? Object.keys(data.economic_data.income.distribution) : [],
    datasets: [{
      data: data ? Object.values(data.economic_data.income.distribution) : [],
      backgroundColor: [COLORS.secondary, COLORS.warning, COLORS.primary, COLORS.success],
      borderRadius: 4
    }]
  };

  const incomeChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'x' as const,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            return `${context.label}: ${context.parsed.y}%`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false,
          drawBorder: false,
          drawOnChartArea: false,
          drawTicks: false
        },
        border: { display: false },
        ticks: {
          autoSkip: false
        }
      },
      y: {
        beginAtZero: true,
        max: 50,
        grid: {
          color: '#ECEDF3',
          drawBorder: false,
          lineWidth: 1
        },
        ticks: {
          callback: function (value: any) {
            return value + '%';
          }
        }
      }
    }
  };

  const ownerBurdenChartData = {
    datasets: [{
      data: data ? [data.housing_data.costs.owner_cost_burden, 100 - data.housing_data.costs.owner_cost_burden] : [0, 100],
      backgroundColor: [COLORS.primary, '#f0f0f0'],
      borderWidth: 0
    }]
  };

  const renterBurdenChartData = {
    datasets: [{
      data: data ? [data.housing_data.costs.renter_cost_burden, 100 - data.housing_data.costs.renter_cost_burden] : [0, 100],
      backgroundColor: [COLORS.primary, '#f0f0f0'],
      borderWidth: 0
    }]
  };

  const burdenChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false }
    }
  };

  const raceChartData = {
    labels: data ? data.race_data.map(item => item.race) : [],
    datasets: [{
      data: data ? data.race_data.map(item => item.percentage) : [],
      backgroundColor: SORTED_RACE_COLORS,
      borderWidth: 0
    }]
  };

  const raceChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    spacing: 5,
    rotation: -90,
    animation: {
      animateRotate: true,
      duration: 1000
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            const item = data?.race_data[context.dataIndex];
            return item ? `${item.race}: ${formatNumber(item.population)} (${item.percentage}%)` : '';
          }
        }
      }
    }
  };

  const populationTrendsData = {
    labels: data ? data.population_trends.years : [],
    datasets: [
      {
        label: 'Population',
        data: data ? data.population_trends.population : [],
        borderColor: '#4285F4',
        backgroundColor: 'rgba(66, 133, 244, 0.1)',
        borderWidth: 3,
        fill: false,
        tension: 0.1,
        yAxisID: 'y1',
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#4285F4',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2
      },
      {
        label: 'Growth Rate (%)',
        data: data ? data.population_trends.growth_rate : [],
        borderColor: '#34A853',
        backgroundColor: 'rgba(52, 168, 83, 0.1)',
        borderWidth: 2,
        borderDash: [5, 5],
        fill: false,
        tension: 0.1,
        yAxisID: 'y2',
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: '#34A853',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2
      },
      {
        label: 'Rate of Growth Change (%)',
        data: data ? data.population_trends.acceleration : [],
        borderColor: '#FF9800',
        backgroundColor: 'rgba(255, 152, 0, 0.1)',
        borderWidth: 2,
        borderDash: [2, 3],
        fill: false,
        tension: 0.1,
        yAxisID: 'y2',
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: '#FF9800',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2
      }
    ]
  };

  const populationTrendsOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          generateLabels: function (chart: any) {
            return chart.data.datasets.map((ds: any) => ({
              text: ds.label,
              fillStyle: ds.borderColor,
              strokeStyle: ds.borderColor,
              lineWidth: ds.borderWidth,
              lineDash: ds.borderDash || [],
              pointStyle: 'circle'
            }));
          }
        }
      },
      tooltip: {
        callbacks: {
          title: (context: any) => `Year: ${context[0].label}`,
          label: (context: any) => {
            const datasetLabel = context.dataset.label;
            const value = context.parsed.y;
            if (datasetLabel === 'Population') {
              return `Population: ${formatNumber(value)}`;
            } else if (datasetLabel === 'Growth Rate (%)') {
              return value !== null ? `Growth Rate: ${value.toFixed(2)}%` : 'Growth Rate: N/A';
            } else if (datasetLabel === 'Rate of Growth Change (%)') {
              return value !== null ? `Acceleration: ${value.toFixed(2)}%` : 'Acceleration: N/A';
            }
            return `${datasetLabel}: ${value}`;
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        grid: {
          display: false
        },
        ticks: {
          color: '#666',
          font: { size: 12 }
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'left',
        grid: {
          color: '#f0f0f0',
          lineWidth: 1
        },
        ticks: {
          callback: (value: any) => formatNumber(value),
          font: { size: 12 },
          color: '#666'
        }
      },
      y2: {
        type: 'linear',
        display: false,
        position: 'right',
        min: -10,
        max: 10,
        grid: {
          drawOnChartArea: false
        },
        ticks: {
          callback: (value: any) => value.toFixed(1) + '%'
        }
      }
    }
  };

  // Render population pyramid
  const renderPopulationPyramid = (): React.ReactElement | null => {
    if (!data || !data.age_data) return null;

    const maxPopulation = Math.max(...data.age_data.map(d => Math.max(d.male, d.female)));

    return (
      <div className="flex flex-col items-stretch">
        <div className="text-center text-sm font-semibold text-[#6c757d] flex justify-center gap-[61px]">
          <div className="flex items-center gap-2 text-sm text-[#6c757d] mr-[-2px] ml-[17px]">
            <span>Male</span>
            <span className="w-4 h-4 rounded bg-[#26B6EA]"></span>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#6c757d] mr-[-2px] ml-[17px]">
            <span className="w-4 h-4 rounded bg-[#ED479A]"></span>
            <span>Female</span>
          </div>
        </div>
        <span className="text-center leading-4">
          Age
        </span>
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
                <div className="w-[45px] text-center text-xs font-medium text-[#2c3e50] bg-[#D3D3DE] border border-[#e9ecef]">{ageData.age}</div>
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

  // Render race legend
  const renderRaceLegend = (): React.ReactElement | null => {
    if (!data || !data.race_data) return null;

    const sortedRaceData = [...data.race_data].sort((a, b) => b.percentage - a.percentage);

    return (
      <div className="grid grid-cols-1 gap-2 text-[11px] flex-grow" id="raceLegend">
        {sortedRaceData.map((item, index) => (
          <div key={index} className="flex items-center gap-1">
            <span 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: SORTED_RACE_COLORS[index] }}
            ></span>
            <span>{item.race} ({item.percentage}%)</span>
          </div>
        ))}
      </div>
    );
  };

  // Render race table
  const renderRaceTable = (): React.ReactElement | null => {
    if (!data || !data.race_data) return null;

    const sortedRaceData = [...data.race_data].sort((a, b) => b.percentage - a.percentage);

    return (
      <div className="rounded-2xl overflow-clip border border-[#ECEDF3] flex-grow">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="text-left py-2 px-3 text-[11px] font-semibold text-[#6c757d] border-b border-[#e9ecef] bg-[#F2F2F7]">Population</th>
              <th className="text-left py-2 px-3 text-[11px] font-semibold text-[#6c757d] border-b border-[#e9ecef] bg-[#F2F2F7]">Race</th>
              <th className="text-left py-2 px-3 text-[11px] font-semibold text-[#6c757d] border-b border-[#e9ecef] bg-[#F2F2F7]">% of Total</th>
            </tr>
          </thead>
                      <tbody id="raceTableBody">
              {sortedRaceData.map((item, index) => (
                <tr key={index} className={`hover:bg-[#f8f9fa] ${index % 2 === 1 ? 'bg-[#f8f9fa]' : ''}`}>
                  <td className="py-2 px-3 text-[11px] text-[#2c3e50] border-b border-[#f8f9fa] text-start">{item.race}</td>
                  <td className="py-2 px-3 text-[11px] text-[#2c3e50] border-b border-[#f8f9fa] text-center">{formatNumber(item.population)}</td>
                  <td className="py-2 px-3 text-[11px] text-[#2c3e50] border-b border-[#f8f9fa] text-center">{item.percentage}%</td>
                </tr>
              ))}
            </tbody>
        </table>
      </div>
    );
  };

  // Loading skeleton components
  const LoadingSkeleton: React.FC = () => (
    <div className="bg-gradient-to-r from-[#f0f0f0] via-[#e0e0e0] to-[#f0f0f0] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] h-[300px] w-[300px] rounded-full"></div>
  );

  const RaceLoadingSkeleton: React.FC = () => (
    <div id="raceLoading">
      <div className="flex justify-center flex-wrap" style={{ gap: '40px' }}>
        <LoadingSkeleton />
        <div className="grid grid-cols-1 gap-2 text-[10px]">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-gradient-to-r from-[#f0f0f0] via-[#e0e0e0] to-[#f0f0f0] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] rounded h-4 w-[200px] mb-2"></div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl overflow-clip border border-[#ECEDF3] flex-grow">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="bg-gradient-to-r from-[#f0f0f0] via-[#e0e0e0] to-[#f0f0f0] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] rounded h-5 w-full mb-2"></div>
        ))}
      </div>
    </div>
  );

  const AgeLoadingSkeleton: React.FC = () => (
    <div id="ageLoading" className="mb-5 flex flex-col items-center">
      {[10, 20, 30, 57, 65, 90, 90, 70, 62, 53, 35, 20, 10].map((width, i) => (
        <div key={i} className="bg-gradient-to-r from-[#f0f0f0] via-[#e0e0e0] to-[#f0f0f0] bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] rounded h-[30px] w-full mb-2.5" style={{ width: `${width}%` }}></div>
      ))}
    </div>
  );

  // Error state components
  const ErrorState: React.FC<ErrorStateProps> = ({ message, onRetry }) => (
    <div className="flex flex-col items-center justify-center py-10 px-5 border-2 border-dashed border-red-500 rounded-lg bg-red-50 text-center">
      <svg className="w-12 h-12 text-red-500 mb-4" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
          clipRule="evenodd"></path>
      </svg>
      <p className="text-red-500 text-base font-medium mb-4">{message}</p>
      <button className="bg-red-500 text-white border-none py-2 px-4 rounded cursor-pointer text-sm font-medium transition-colors duration-200 hover:bg-red-600 disabled:bg-gray-500 disabled:cursor-not-allowed" onClick={onRetry}>Retry</button>
    </div>
  );

  if (!data) {
    return <div>Loading...</div>;
  }

  return (
    <>
      {/* Tooltip element for population pyramid */}
      <div id="population-tooltip" className="population-tooltip"></div>

      <div className="p-4 grid gap-5" style={{
        '--tw-animate-shimmer': 'shimmer 1.5s infinite',
        '--tw-bg-shimmer': 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
        '--tw-bg-shimmer-size': '200% 100%'
      } as React.CSSProperties}>
        <style>{`
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
        `}</style>
        <header className="flex items-stretch rounded-2xl gap-4">
          <div className="flex flex-col justify-between">
            <div className="flex flex-col gap-8">
              <p className="text-2xl font-medium text-[#121521]">Demographic Overview</p>
              <p className="bg-[#F2F2F7] rounded-full text-center py-3 px-5 text-2xl font-medium text-[#121521]">Scottsdale, AZ 85258</p>
            </div>
            <div className="flex items-center relative top-[23px] left-[16px]">
              <div className="text-xl font-normal text-[#374151]">Population:</div>
              <div className="text-3xl font-semibold text-[#1f2937] ml-2" id="totalPopulation">
                {formatNumber(data.total_population)}
              </div>
            </div>
          </div>

          <div className="border border-[#ECEDF3] rounded-2xl p-2 px-4 text-[#121521] font-normal min-w-[290px] flex-1">
            <div className="font-medium text-base mb-2">Median Home Value</div>
            <div className="flex items-center self-start gap-4 justify-around">
              <div className="text-l text-[#1f2937]" id="medianHomeValue">
                {formatCurrency(data.housing_data.costs.median_home_value)}
              </div>
              <div className="relative w-[120px] h-[120px]">
                <Doughnut data={ownerBurdenChartData} options={burdenChartOptions} />
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center text-sm font-medium text-[#2c3e50]">Owner<br /><span id="ownerCostBurden">{data.housing_data.costs.owner_cost_burden}%</span></div>
              </div>
              <div className="flex items-center text-green-500" id="medianHomePercentageIncrease">
                ↑ <span className="ml-1.5 text-green-500">{data.housing_data.costs.median_home_percentage_increase.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <div className="border border-[#ECEDF3] rounded-2xl p-2 px-4 text-[#121521] font-normal min-w-[290px] flex-1">
            <div className="font-medium text-base mb-2">Median Rent</div>
            <div className="flex items-center" style={{ gap: '16px', justifyContent: 'space-around' }}>
              <div className="text-l text-[#1f2937]" id="rentValue">
                {formatCurrency(data.housing_data.costs.median_rent)}
              </div>
              <div className="relative w-[120px] h-[120px]">
                <Doughnut data={renterBurdenChartData} options={burdenChartOptions} />
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center text-sm font-medium text-[#2c3e50]">Renter<br /><span id="renterCostBurden">{data.housing_data.costs.renter_cost_burden}%</span></div>
              </div>
              <div className="flex items-center text-green-500" id="medianRentPercentageIncrease">
                ↑ <span className="ml-1.5 text-green-500">{data.housing_data.costs.median_rent_percentage_increase.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <div className="border border-[#ECEDF3] rounded-2xl p-2 px-4 text-[#121521] font-normal min-w-[290px] flex-1">
            <div className="font-medium text-base mb-2">Income Distribution</div>
            <div className="h-[132px] relative">
              <Bar data={incomeChartData} options={incomeChartOptions} />
            </div>
          </div>

          <div className="border border-[#ECEDF3] rounded-2xl p-2 px-4 text-[#121521] font-normal min-w-[290px] flex-1">
            <h3 className="font-medium text-base mb-2">Unemployment Rate</h3>
            <div className="relative w-[200px] h-[120px] mx-auto">
              <Doughnut data={unemploymentGaugeData} options={unemploymentGaugeOptions} />
              <div className="absolute top-[65%] left-1/2 transform -translate-x-1/2 text-2xl font-bold text-[#2c3e50]" id="unemploymentValue">{data.economic_data.unemployment.rate}%</div>
              <div className="absolute top-[90%] left-1/2 transform -translate-x-1/2 text-xs text-[#6c757d]">Unemployment</div>
            </div>
          </div>
        </header>

        <main className="flex flex-wrap gap-4">
          <div className="flex flex-col self-start gap-4 w-[59%]">
            <section>
              <div className="border border-[#ECEDF3] rounded-2xl p-4">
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

            <section className="border border-[#ECEDF3] rounded-2xl p-4 relative">
              {showSkeletons ? (
                <RaceLoadingSkeleton />
              ) : showErrors ? (
                <ErrorState 
                  message="Failed to load race data" 
                  onRetry={loadDemographicData}
                />
              ) : (
                <div id="raceContent" className="flex items-center">
                  <div className="flex flex-col self-start gap-4">
                    <h2 className="text-xl font-medium text-[#2c3e50] text-start">Population by Race</h2>
                    {renderRaceLegend()}
                  </div>
                  <div className="flex justify-center relative w-[250px]">
                    <Doughnut data={raceChartData} options={raceChartOptions} />
                  </div>
                  {renderRaceTable()}
                </div>
              )}
            </section>
          </div>

          <section className="border border-[#ECEDF3] rounded-2xl p-4 relative flex-grow">
            <h2 className="text-xl font-medium text-[#2c3e50] text-start">Population by Age</h2>

            {showSkeletons ? (
              <AgeLoadingSkeleton />
            ) : showErrors ? (
              <ErrorState 
                message="Failed to load age data" 
                onRetry={loadDemographicData}
              />
            ) : (
              <div id="ageContent">
                {renderPopulationPyramid()}

                <div className="flex justify-center items-center">
                  <div className="flex flex-col items-center">
                    <span id="malePopulation" className="text-l text-[#1f2937]">
                      {formatNumber(data.male_population)}
                    </span>
                    <span id="malePercentage" className="mt-1 text-sm font-medium text-[#2c3e50]">
                      {data.gender_data.male}%
                    </span>
                  </div>
                  <div className="h-[32px] w-[77px]">
                    <Doughnut data={genderChartData} options={genderChartOptions} />
                  </div>
                  <div className="flex flex-col items-center">
                    <span id="femalePopulation" className="text-l text-[#1f2937]">
                      {formatNumber(data.female_population)}
                    </span>
                    <span id="femalePercentage" className="mt-1 text-sm font-medium text-[#2c3e50]">
                      {data.gender_data.female}%
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>
    </>
  );
};

export default DemographicDashboard;
