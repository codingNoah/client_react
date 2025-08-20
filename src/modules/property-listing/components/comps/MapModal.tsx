import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTheme } from "@/components/theme-provider";
import type { ExtendedComp } from "../../lib/propertyDetailType";

interface MapModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: ExtendedComp;
}

export function MapModal({ isOpen, onClose, property }: MapModalProps) {
  console.log('MapModal render:', { isOpen, property: property?.address });
  
  // Simple test version first
  if (isOpen) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
              Map View - {property.address}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              ✕
            </button>
          </div>
          
          <div className="space-y-4">
            {/* Property Info */}
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">{property.address}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {property.beds} beds • {property.baths} baths • {property.sqft.toLocaleString()} sqft
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-lg text-gray-900 dark:text-gray-100">{property.price}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{property.status}</p>
              </div>
            </div>

            {/* Map Section */}
            <div className="relative h-80 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-700">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-green-100 dark:from-blue-800 dark:to-green-800">
                {/* Simplified map representation */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-lg font-bold text-white shadow-lg">
                    {property.status === 'Sold' ? 'S' : property.status === 'Active' ? 'A' : 'P'}
                  </div>
                </div>
                
                {/* Distance Info */}
                <div className="absolute right-4 bottom-4 rounded bg-white dark:bg-gray-700 px-3 py-2 text-sm font-medium text-gray-900 dark:text-gray-100 shadow-lg">
                  Distance: {property.distance}
                </div>
                
                {/* Property Details Overlay */}
                <div className="absolute left-4 top-4 rounded bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 shadow-lg">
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
                  <span className="text-gray-900 dark:text-gray-100">{property.lotSize}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Car Spaces:</span>
                  <span className="text-gray-900 dark:text-gray-100">{property.carSpaces}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Avg Price:</span>
                  <span className="text-gray-900 dark:text-gray-100">{property.averagePrice.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Avg Sqft:</span>
                  <span className="text-gray-900 dark:text-gray-100">{property.averageSqft.amount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}