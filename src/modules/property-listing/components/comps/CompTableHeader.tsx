import { useTheme } from "@/components/theme-provider"

interface PropertyTableHeaderProps {
    className?: string
  }
  
  export default function PropertyTableHeader({ className = "" }: PropertyTableHeaderProps) {
    const { theme } = useTheme();
    const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    const themeClasses = {
      headerBg: isDarkMode ? 'bg-gray-700' : 'bg-gray-100',
      headerBorder: isDarkMode ? 'border-gray-600' : 'border-gray-200',
      headerText: isDarkMode ? 'text-gray-300' : 'text-gray-600',
    };

    const columns = [
      { label: "Address", width: "flex-2 min-w-0 ml-4" },
      { label: "Status", width: "flex-1 min-w-0" },
      { label: "Property Type", width: "flex-1 min-w-0" },
      { label: "Beds", width: "flex-1 min-w-0" },
      { label: "Baths", width: "flex-1 min-w-0" },
      { label: "Area (sqft)", width: "flex-1 min-w-0" },
      { label: "Lot (sqft)", width: "flex-1 min-w-0" },
      { label: "Year Built", width: "flex-1 min-w-0" },
      { label: "Listing Price", width: "flex-1 min-w-0" },
      { label: "ARV", width: "flex-1 min-w-0" },
      { label: "Distance", width: "flex-1 min-w-0" },
      { label: "Map", width: "flex-1 min-w-0" },
      { label: "", width: "flex-grow-0 min-w-4" },
    ]
  
    return (
      <div className={`${themeClasses.headerBg} border-b ${themeClasses.headerBorder} ${className} my-4 rounded-xl overflow-hidden w-full`}>
        <div className="flex items-center px-4 py-3 gap-4 w-full">
          {columns.map((column, index) => (
            <div key={index} className={`${column.width} text-sm font-medium ${themeClasses.headerText} text-center whitespace-nowrap`}>
              {column.label}
            </div>
          ))}
        </div>
      </div>
    )
  }
  