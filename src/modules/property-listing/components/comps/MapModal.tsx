import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTheme } from "@/components/theme-provider";
import type { ExtendedComp } from "../../lib/propertyDetailType";

interface MapModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: ExtendedComp;
}

export function MapModal({ isOpen, onClose, property }: MapModalProps) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  const themeClasses = {
    mapBg: isDarkMode ? 'bg-gray-700' : 'bg-gray-100',
    mapGradient: isDarkMode ? 'from-blue-800 to-green-800' : 'from-blue-100 to-green-100',
    iconBg: isDarkMode ? 'bg-gray-700' : 'bg-white',
    text: isDarkMode ? 'text-gray-100' : 'text-gray-900',
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className={`${themeClasses.text}`}>
            Map View - {property.address}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Property Info */}
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div>
              <p className={`font-medium ${themeClasses.text}`}>{property.address}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {property.beds} beds • {property.baths} baths • {property.sqft.toLocaleString()} sqft
              </p>
            </div>
            <div className="text-right">
              <p className={`font-bold text-lg ${themeClasses.text}`}>{property.price}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{property.status}</p>
            </div>
          </div>

          {/* Map Section */}
          <div className={`relative h-80 overflow-hidden rounded-lg ${themeClasses.mapBg}`}>
            <div className={`absolute inset-0 bg-gradient-to-br ${themeClasses.mapGradient}`}>
              {/* Simplified map representation */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-lg font-bold text-white shadow-lg">
                  {property.status === 'Sold' ? 'S' : property.status === 'Active' ? 'A' : 'P'}
                </div>
              </div>
              
              {/* Distance Info */}
              <div className={`absolute right-4 bottom-4 rounded ${themeClasses.iconBg} px-3 py-2 text-sm font-medium ${themeClasses.text} shadow-lg`}>
                Distance: {property.distance}
              </div>
              
              {/* Property Details Overlay */}
              <div className={`absolute left-4 top-4 rounded ${themeClasses.iconBg} px-3 py-2 text-sm ${themeClasses.text} shadow-lg`}>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Score:</span>
                    <span className="font-bold text-blue-600">{property.score}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Built:</span>
                    <span>{property.yearBuilt}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Lot Size:</span>
                <span className={themeClasses.text}>{property.lotSize}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Car Spaces:</span>
                <span className={themeClasses.text}>{property.carSpaces}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Avg Price:</span>
                <span className={themeClasses.text}>{property.averagePrice.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Avg Sqft:</span>
                <span className={themeClasses.text}>{property.averageSqft.amount}</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
