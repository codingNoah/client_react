import { useTheme } from "@/components/theme-provider"

interface ZipCodeStatsProps {
    avgSalePrice?: number
    avgPPSF?: number
    avgDaysOnMarket?: number
  }
  
  export default function ZipCodeStats({
    avgSalePrice = 397628,
    avgPPSF = 219.42,
    avgDaysOnMarket = 56,
  }: ZipCodeStatsProps) {
    const { theme } = useTheme();
    const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    const themeClasses = {
      text: isDarkMode ? 'text-gray-300' : 'text-gray-600',
      textBold: isDarkMode ? 'text-gray-100' : 'text-gray-900',
      separator: isDarkMode ? 'text-gray-500' : 'text-gray-400',
    };

    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount)
    }
  
    const formatPPSF = (amount: number) => {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount)
    }
  
    return (
      <div className={`flex items-center gap-2 text-sm ${themeClasses.text}`}>
        <div className="flex items-center gap-2">
          <span>Avg. Sale Price:</span>
          <span className={`font-medium ${themeClasses.textBold}`}>{formatCurrency(avgSalePrice)}</span>
        </div>
        <span className={themeClasses.separator}>|</span>
        <div className="flex items-center gap-2">
          <span>Avg. PPSF:</span>
          <span className={`font-medium ${themeClasses.textBold}`}>{formatPPSF(avgPPSF)}</span>
        </div>
        <span className={themeClasses.separator}>|</span>
        <div className="flex items-center gap-2">
          <span>Avg. Days On Market:</span>
          <span className={`font-medium ${themeClasses.textBold}`}>{avgDaysOnMarket}</span>
        </div>
      </div>
    )
  }
  