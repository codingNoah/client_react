import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

export function PropertyListingSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b bg-white px-4 py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center space-x-3">
            <Skeleton className="h-6 w-6 rounded-full" />
            <Skeleton className="h-6 w-48 sm:w-64" />
          </div>

          <div className="hidden items-center space-x-4 md:flex">
            <div className="flex items-center space-x-2">
              <Skeleton className="h-5 w-5" />
              <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-9 w-20 rounded-md" />
          </div>

          <div className="flex items-center space-x-2 md:hidden">
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
          </div>
        </div>
      </div>

      <div className="mx-auto px-4 py-6">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Left Column - Images and Notes (37% on desktop) */}
          <div className="w-full space-y-6 lg:w-[37%]">
            {/* Main Image */}
            <div className="relative">
              <Skeleton className="h-64 w-full rounded-lg sm:h-80 lg:h-96" />
              <div className="absolute bottom-4 left-4">
                <Skeleton className="h-8 w-16 rounded-full" />
              </div>
              <div className="absolute right-4 bottom-4 flex space-x-2">
                <Skeleton className="h-10 w-10 rounded-full" />
                <Skeleton className="h-10 w-10 rounded-full" />
              </div>
            </div>

            {/* Thumbnail Gallery */}
            <div className="grid grid-cols-3 gap-3">
              <Skeleton className="h-20 rounded-lg sm:h-24 lg:h-28" />
              <Skeleton className="h-20 rounded-lg sm:h-24 lg:h-28" />
              <div className="relative">
                <Skeleton className="h-20 rounded-lg sm:h-24 lg:h-28" />
                <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/50">
                  <Skeleton className="h-6 w-6 rounded-full bg-white/20 sm:h-8 sm:w-8" />
                </div>
              </div>
            </div>

            {/* User Avatars */}
            <div className="flex items-center space-x-3 overflow-x-auto pb-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="h-10 w-10 flex-shrink-0 rounded-full sm:h-12 sm:w-12"
                />
              ))}
              <Skeleton className="h-10 w-10 flex-shrink-0 rounded-full border-2 border-dashed sm:h-12 sm:w-12" />
              <Skeleton className="ml-4 h-6 w-6 flex-shrink-0 rounded-full sm:h-8 sm:w-8" />
            </div>

            {/* Notes Section */}
            <Card className="border-yellow-200 bg-yellow-50 p-4">
              <div className="mb-4 flex items-center justify-between">
                <Skeleton className="h-6 w-16 sm:h-7" />
                <div className="flex space-x-2">
                  <Skeleton className="h-5 w-5 sm:h-6 sm:w-6" />
                  <Skeleton className="h-5 w-5 sm:h-6 sm:w-6" />
                  <Skeleton className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
              </div>

              <div className="space-y-4">
                {/* Note 1 */}
                <div className="flex space-x-3">
                  <Skeleton className="h-8 w-8 flex-shrink-0 rounded-full sm:h-10 sm:w-10" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex items-center justify-between">
                      <Skeleton className="h-3 w-16 sm:h-4" />
                      <Skeleton className="h-3 w-12 sm:h-4" />
                    </div>
                    <div className="space-y-1">
                      <Skeleton className="h-3 w-full sm:h-4" />
                      <Skeleton className="h-3 w-full sm:h-4" />
                      <Skeleton className="h-3 w-3/4 sm:h-4" />
                    </div>
                  </div>
                </div>

                {/* Note 2 */}
                <div className="flex space-x-3">
                  <Skeleton className="h-8 w-8 flex-shrink-0 rounded-full sm:h-10 sm:w-10" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex items-center justify-between">
                      <Skeleton className="h-3 w-20 sm:h-4" />
                      <Skeleton className="h-3 w-16 sm:h-4" />
                    </div>
                    <div className="space-y-1">
                      <Skeleton className="h-3 w-full sm:h-4" />
                      <Skeleton className="h-3 w-full sm:h-4" />
                      <Skeleton className="h-3 w-4/5 sm:h-4" />
                    </div>
                  </div>
                </div>

                {/* Note 3 */}
                <div className="flex space-x-3">
                  <Skeleton className="h-8 w-8 flex-shrink-0 rounded-full sm:h-10 sm:w-10" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex items-center justify-between">
                      <Skeleton className="h-3 w-12 sm:h-4" />
                      <Skeleton className="h-3 w-8 sm:h-4" />
                    </div>
                    <Skeleton className="h-3 w-2/3 sm:h-4" />
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column - Property Details (63% on desktop) */}
          <div className="w-full space-y-6 lg:w-[63%]">
            {/* Mobile Sections Toggle */}
            <div className="space-y-3 lg:hidden">
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-5 w-32 sm:h-6" />
                  <Skeleton className="h-4 w-5 sm:h-5" />
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-5 w-40 sm:h-6" />
                  <Skeleton className="h-4 w-5 sm:h-5" />
                </div>
              </Card>
            </div>

            {/* Desktop Property Details */}
            <Card className="hidden p-6 lg:block">
              <div className="mb-6 flex items-center justify-between">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-5 w-24" />
              </div>

              <div className="space-y-6">
                {/* Property Type and Year Built */}
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  <div>
                    <Skeleton className="mb-2 h-4 w-24" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <div>
                    <Skeleton className="mb-2 h-4 w-20" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>

                {/* Bedroom, Bathroom, APN */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <div>
                    <Skeleton className="mb-2 h-4 w-16" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <div>
                    <Skeleton className="mb-2 h-4 w-18" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <div>
                    <Skeleton className="mb-2 h-4 w-12" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>

                {/* Property Size and Lot Size */}
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  <div>
                    <Skeleton className="mb-2 h-4 w-28" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <div>
                    <Skeleton className="mb-2 h-4 w-24" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>

                {/* HOA Dues and Frequency */}
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  <div>
                    <Skeleton className="mb-2 h-4 w-20" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <div>
                    <Skeleton className="mb-2 h-4 w-28" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>

                {/* Legal Description */}
                <div>
                  <Skeleton className="mb-2 h-4 w-32" />
                  <Skeleton className="h-24 w-full" />
                </div>

                {/* Subdivision Name */}
                <div>
                  <Skeleton className="mb-2 h-4 w-32" />
                  <Skeleton className="h-10 w-full" />
                </div>

                {/* Waste Type and Water Type */}
                <div className="space-y-4">
                  <div>
                    <Skeleton className="mb-3 h-4 w-24" />
                    <div className="flex flex-wrap gap-2">
                      <Skeleton className="h-10 w-20" />
                      <Skeleton className="h-10 w-20" />
                      <Skeleton className="h-10 w-24" />
                      <Skeleton className="h-10 w-16" />
                    </div>
                  </div>

                  <div>
                    <Skeleton className="mb-3 h-4 w-28" />
                    <div className="flex flex-wrap gap-2">
                      <Skeleton className="h-10 w-16" />
                      <Skeleton className="h-10 w-12" />
                    </div>
                  </div>
                </div>

                {/* Electric Supply */}
                <div>
                  <Skeleton className="mb-3 h-4 w-28" />
                  <div className="flex gap-2">
                    <Skeleton className="h-10 w-16" />
                    <Skeleton className="h-10 w-12" />
                  </div>
                </div>
              </div>
            </Card>

            {/* Additional Informations */}
            <Card className="hidden p-6 lg:block">
              <Skeleton className="mb-6 h-6 w-40" />

              <div className="space-y-6">
                {/* Interior and Basement */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                  <div>
                    <Skeleton className="mb-3 h-5 w-16" />
                    <div className="space-y-4">
                      <div>
                        <Skeleton className="mb-2 h-4 w-24" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <Skeleton className="mb-3 h-5 w-20" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>

                {/* Flooring */}
                <div>
                  <Skeleton className="mb-3 h-5 w-16" />
                  <Skeleton className="h-10 w-full" />
                </div>

                {/* Utility Details */}
                <div>
                  <Skeleton className="mb-3 h-5 w-24" />
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    <div>
                      <Skeleton className="mb-2 h-4 w-16" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                    <div>
                      <Skeleton className="mb-2 h-4 w-16" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </div>
                </div>

                {/* Heating Fuel */}
                <div>
                  <Skeleton className="mb-2 h-4 w-24" />
                  <Skeleton className="h-10 w-full" />
                </div>

                {/* Others */}
                <div>
                  <Skeleton className="mb-3 h-5 w-16" />
                  <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
                    <div>
                      <Skeleton className="mb-2 h-4 w-28" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                    <div>
                      <Skeleton className="mb-2 h-4 w-32" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    <div>
                      <Skeleton className="mb-2 h-4 w-20" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                    <div>
                      <Skeleton className="mb-2 h-4 w-24" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="safe-area-pb fixed right-0 bottom-0 left-0 border-t bg-white px-4 py-2 lg:hidden">
        <div className="grid grid-cols-4 gap-2">
          <div className="text-center">
            <Skeleton className="mx-auto mb-1 h-5 w-5 sm:h-6 sm:w-6" />
            <Skeleton className="mx-auto h-3 w-12 sm:w-16" />
          </div>
          <div className="text-center">
            <Skeleton className="mx-auto mb-1 h-5 w-5 sm:h-6 sm:w-6" />
            <Skeleton className="mx-auto h-3 w-8 sm:w-12" />
          </div>
          <div className="text-center">
            <Skeleton className="mx-auto mb-1 h-5 w-5 sm:h-6 sm:w-6" />
            <Skeleton className="mx-auto h-3 w-16 sm:w-20" />
          </div>
          <div className="text-center">
            <Skeleton className="h-8 w-full rounded-md sm:h-9" />
          </div>
        </div>
      </div>
    </div>
  );
}
