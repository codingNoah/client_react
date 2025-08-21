import { color } from "framer-motion";
import type { ColorPalette, DemographicData } from "../types/demographic.types";

// Theme-aware color schemes
export const getThemeColors = (isDarkMode: boolean) => ({
  // Chart colors
  primary: isDarkMode ? '#60A5FA' : '#4285F4',
  secondary: isDarkMode ? '#F87171' : '#EA4335',
  success: isDarkMode ? '#4ADE80' : '#34A853',
  warning: isDarkMode ? '#FBBF24' : '#FBBC05',
  male: isDarkMode ? '#7DD3FC' : '#5dade2',
  female: isDarkMode ? '#F472B6' : '#e91e63',

  // Chart backgrounds and fills
  chartBackground: isDarkMode ? '#1F2937' : '#FFFFFF',
  gridColor: isDarkMode ? '#374151' : '#ECEDF3',
  textPrimary: isDarkMode ? '#F9FAFB' : '#121521',
  textSecondary: isDarkMode ? '#D1D5DB' : '#6c757d',
  textMuted: isDarkMode ? '#9CA3AF' : '#2c3e50',

  // Chart fills with opacity
  fillOpacity: isDarkMode ? '0.2' : '0.1',

  // Neutral colors
  neutral: isDarkMode ? '#f0f0f0' : '#f0f0f0',
  neutralLight: isDarkMode ? '#374151' : '#e0e0e0',

  // Palette for multiple data series
  palette: isDarkMode
    ? ['#60A5FA', '#F87171', '#4ADE80', '#FBBF24', '#A78BFA', '#22D3EE', '#FB923C']
    : ['#4285F4', '#EA4335', '#34A853', '#FBBC05', '#9C27B0', '#00BCD4', '#FF9800']
});

// Color constants (now theme-aware)
export const getColors = (isDarkMode: boolean): ColorPalette => {
  const themeColors = getThemeColors(isDarkMode);
  return {
    primary: themeColors.primary,
    secondary: themeColors.secondary,
    success: themeColors.success,
    warning: themeColors.warning,
    male: themeColors.male,
    female: themeColors.female,
    palette: themeColors.palette
  };
};

export const getSortedRaceColors = (isDarkMode: boolean) => [
  isDarkMode ? "#3B82F6" : "#0088FF",
  isDarkMode ? "#06B6D4" : "#00C3D0",
  isDarkMode ? "#10B981" : "#34C759",
  isDarkMode ? "#8B5CF6" : "#6155F5",
  isDarkMode ? "#0891B2" : "#00C8B3",
  isDarkMode ? "#F59E0B" : "#FF8D29",
  isDarkMode ? "#EAB308" : "#FFCC00",
  isDarkMode ? "#F97316" : "#FF8D28"
];

// Utility functions
export const formatNumber = (num: number): string => {
  return num.toLocaleString();
};

export const formatCurrency = (num: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(num);
};

// Chart configurations
export const getGenderChartData = (data: DemographicData | null, isDarkMode: boolean) => {
  const colors = getColors(isDarkMode);
  return {
    labels: ['Female', 'Male'],
    datasets: [{
      data: data ? [data.gender_data.female, data.gender_data.male] : [0, 0],
      backgroundColor: [colors.secondary, colors.primary],
      borderWidth: 0,
      hoverOffset: 0
    }]
  };
};

export const getGenderChartOptions = (isDarkMode: boolean) => {
  const themeColors = getThemeColors(isDarkMode);
  return {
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
};

export const getUnemploymentGaugeData = (data: DemographicData | null, isDarkMode: boolean) => {
  const colors = getColors(isDarkMode);
  return {
    datasets: [{
      data: data ? [data.economic_data.unemployment.rate, 12 - data.economic_data.unemployment.rate] : [0, 12],
      backgroundColor: data && data.economic_data.unemployment.rate >= 8 ? colors.secondary :
        data && data.economic_data.unemployment.rate >= 4 ? colors.warning : colors.success,
      borderWidth: 0,
      cutout: '80%',
      circumference: 180,
      rotation: 270
    }]
  };
};

export const getUnemploymentGaugeOptions = (isDarkMode: boolean) => {
  const themeColors = getThemeColors(isDarkMode);
  return {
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
};

export const getIncomeChartData = (data: DemographicData | null, isDarkMode: boolean) => {
  const colors = getColors(isDarkMode);
  return {
    labels: data ? Object.keys(data.economic_data.income.distribution) : [],
    datasets: [{
      data: data ? Object.values(data.economic_data.income.distribution) : [],
      backgroundColor: [colors.secondary, colors.warning, colors.primary, colors.success],
      borderRadius: 4
    }]
  };
};

export const getIncomeChartOptions = (isDarkMode: boolean) => {
  const themeColors = getThemeColors(isDarkMode);
  return {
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
          autoSkip: false,
          color: themeColors.textSecondary
        }
      },
      y: {
        beginAtZero: true,
        max: 50,
        grid: {
          color: themeColors.gridColor,
          drawBorder: false,
          lineWidth: 1
        },
        ticks: {
          callback: function (value: any) {
            return value + '%';
          },
          color: themeColors.textSecondary
        }
      }
    }
  };
};

export const getBurdenChartData = (data: DemographicData | null, isOwner: boolean, isDarkMode: boolean) => {
  const colors = getColors(isDarkMode);
  const themeColors = getThemeColors(isDarkMode);
  return {
    datasets: [{
      data: data ? [
        isOwner ? data.housing_data.costs.owner_cost_burden : data.housing_data.costs.renter_cost_burden,
        100 - (isOwner ? data.housing_data.costs.owner_cost_burden : data.housing_data.costs.renter_cost_burden)
      ] : [0, 100],
      backgroundColor: [colors.primary, themeColors.neutral],
      borderWidth: 0
    }]
  };
};

export const getBurdenChartOptions = (isDarkMode: boolean) => {
  const themeColors = getThemeColors(isDarkMode);
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false }
    }
  };
};

export const getRaceChartData = (data: DemographicData | null, isDarkMode: boolean) => {
  const raceColors = getSortedRaceColors(isDarkMode);
  return {
    labels: data ? data.race_data.map(item => item.race) : [],
    datasets: [{
      data: data ? data.race_data.map(item => item.percentage) : [],
      backgroundColor: raceColors,
      borderWidth: 0
    }]
  };
};

export const getRaceChartOptions = (isDarkMode: boolean) => {
  const themeColors = getThemeColors(isDarkMode);
  return {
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
            return `${context.label}: ${context.parsed.y}%`;
          }
        }
      }
    }
  };
};

export const getPopulationTrendsData = (data: DemographicData | null, isDarkMode: boolean) => {
  const colors = getColors(isDarkMode);
  const themeColors = getThemeColors(isDarkMode);
  const fillOpacity = themeColors.fillOpacity;

  return {
    labels: data ? data.population_trends.years : [],
    datasets: [
      {
        label: 'Population',
        data: data ? data.population_trends.population : [],
        borderColor: colors.primary,
        backgroundColor: `rgba(96, 165, 250, ${fillOpacity})`,
        borderWidth: 3,
        fill: false,
        tension: 0.1,
        yAxisID: 'y1',
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: colors.primary,
        pointBorderColor: themeColors.chartBackground,
        pointBorderWidth: 2
      },
      {
        label: 'Growth Rate (%)',
        data: data ? data.population_trends.growth_rate : [],
        borderColor: colors.success,
        backgroundColor: `rgba(74, 222, 128, ${fillOpacity})`,
        borderWidth: 2,
        borderDash: [5, 5],
        fill: false,
        tension: 0.1,
        yAxisID: 'y2',
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: colors.success,
        pointBorderColor: themeColors.chartBackground,
        pointBorderWidth: 2
      },
      {
        label: 'Rate of Growth Change (%)',
        data: data ? data.population_trends.acceleration : [],
        borderColor: colors.warning,
        backgroundColor: `rgba(251, 191, 36, ${fillOpacity})`,
        borderWidth: 2,
        borderDash: [2, 3],
        fill: false,
        tension: 0.1,
        yAxisID: 'y2',
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: colors.warning,
        pointBorderColor: themeColors.chartBackground,
        pointBorderWidth: 2
      }
    ]
  };
};

export const getPopulationTrendsOptions = (isDarkMode: boolean) => {
  const themeColors = getThemeColors(isDarkMode);
  return {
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
          color: themeColors.textPrimary,
          font: {
            size: 12,
            color: themeColors.textPrimary
          },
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
        backgroundColor: themeColors.chartBackground,
        titleColor: themeColors.textPrimary,
        bodyColor: themeColors.textSecondary,
        borderColor: themeColors.gridColor,
        borderWidth: 1,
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
          color: themeColors.textSecondary,
          font: { size: 12 }
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'left',
        grid: {
          color: themeColors.gridColor,
          lineWidth: 1
        },
        ticks: {
          callback: (value: any) => formatNumber(value),
          font: { size: 12 },
          color: themeColors.textSecondary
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
};
