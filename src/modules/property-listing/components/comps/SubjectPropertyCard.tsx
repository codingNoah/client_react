import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ExtendedComp } from "../../lib/propertyDetailType";
import {
  Home,
  DollarSign,
  User,
  Info,
  Bed,
  Bath,
  Square,
  Calendar,
  Car,
  BarChart3,
  MapPin,
  PinIcon,
} from "lucide-react";
import {
  HDBathIcon,
  HDBedIcon,
  HDBuiltIcon,
  HDCarIcon,
  HDLotIcon,
  HDSqFtIcon,
} from "@/components/icons/CustomIcons";

const PropertyMetric = ({
  icon: Icon,
  value,
  label,
}: {
  icon: any;
  value: string | number;
  label: string;
}) => (
  <div
    className="text-muted-foreground flex items-center gap-1 truncate text-sm"
    title={`${value} ${label}`}
  >
    <Icon className="h-4 w-4" />
    <span>
      {value} {label}
    </span>
  </div>
);

const ComparisonMetric = ({
  label,
  amount,
  percentage,
  trend,
}: {
  label: string;
  amount: string;
  percentage: number;
  trend: "up" | "down";
}) => (
  <div className="flex items-center justify-between py-1">
    <span className="text-muted-foreground text-sm">{label}:</span>
    <div className="flex items-center gap-2">
      {trend === "up" ? (
        <span className="font-bold text-green-500">↑</span>
      ) : (
        <span className="font-bold text-red-500">↓</span>
      )}
      <span
        className={`text-sm font-medium ${
          trend === "up" && label === "Average sqft"
            ? "text-green-600"
            : "text-red-600"
        }`}
      >
        {amount} ({percentage}%)
      </span>
    </div>
  </div>
);

export function SubjectPropertyCard({
  activeTab,
  source,
  price,
  score,
  address,
  beds,
  baths,
  sqft,
  lotSize,
  yearBuilt,
  carSpaces,
  status,
  averagePrice,
  averageSqft,
  averageAge,
  distance,
  imageUrl = "https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=1600&auto=format&fit=crop",
}: ExtendedComp) {
  imageUrl =
    "https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=1600&auto=format&fit=crop";

  const priceTagBg =
    activeTab === "SoldComps"
      ? source === "legacy"
        ? "bg-green-50"
        : "bg-blue-50"
      : "bg-white";
  const priceTagBorder =
    activeTab === "SoldComps"
      ? source === "legacy"
        ? "border-2 border-green-500"
        : "border-2 border-blue-500"
      : "border-0";

  return (
    <Card className="mx-auto h-full w-full min-w-[300px] gap-4 overflow-hidden border-2 border-[#4a90e2] p-0 shadow-[0px_0px_0px_10px_rgba(17,121,236,0.2)]">
      {/* Property Image with Overlays */}
      <div className="relative bg-gradient-to-br from-purple-200 to-blue-200">
        <img
          src={imageUrl || "/placeholder.svg"}
          alt="Property"
          className="object-cover"
        />

        {/* Price Tag */}
        <div className="absolute top-2 left-2">
          <div
            className={`rounded-lg px-1 py-0.5 ${priceTagBg} ${priceTagBorder}`}
          >
            <span className="text-xs font-normal">{price}</span>
          </div>
        </div>

        {/* Score and Pin Icon */}
        <div className="absolute top-2 right-2 flex items-center gap-1">
          <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-1">
            <BarChart3 className="h-3 w-3" />
            <span className="text-xs font-normal">{score}</span>
          </div>
          <div className="rounded-[6px] bg-white p-1">
            <PinIcon className="h-3 w-3 text-[#141B34]" />
          </div>
        </div>

        {/* Status Badge */}
        <div className="absolute bottom-2 left-2">
          <Badge
            variant="default"
            className={` ${status === "Sold" ? "border border-red-500 bg-red-100 text-red-500" : ""} ${status === "Active" ? "border border-green-500 bg-green-100 text-green-500" : ""} ${status === "Pending" ? "border border-orange-500 bg-orange-100 text-orange-500" : ""} ${!["Sold", "Active", "Pending"].includes(status) ? "bg-white text-black" : ""} `}
          >
            {status}
          </Badge>
        </div>

        {/* Map and App Icons */}
        <div className="absolute right-4 bottom-4 flex gap-2">
          <div className="rounded-lg bg-white p-2">
            <MapPin className="h-4 w-4 text-blue-600" />
          </div>
          <div className="rounded-lg bg-white p-2">
            <Home className="h-4 w-4 text-red-600" />
          </div>
        </div>
      </div>

      <CardContent className="p-0">
        <div className="mb-2 ml-4 max-w-fit rounded bg-[#1179ec] px-2.5 py-1 text-sm font-medium text-white">
          Subject Property
        </div>
        {/* Address */}
        <div className="px-4 pb-2">
          <h2 className="text-xl font-normal">{address}</h2>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b">
          <Button
            variant="ghost"
            size="sm"
            className="flex-1 rounded-none border-b-2 border-blue-600 text-blue-600"
          >
            <Home className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="flex-1 rounded-none">
            <DollarSign className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="flex-1 rounded-none">
            <User className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="flex-1 rounded-none">
            <Info className="h-4 w-4" />
          </Button>
        </div>

        {/* Property Details Grid */}
        <div className="grid grid-cols-3 gap-2 border-b-1 border-gray-200 px-2 py-4">
          <PropertyMetric icon={HDBedIcon} value={beds} label="Beds" />
          <PropertyMetric
            icon={HDSqFtIcon}
            value={`${sqft.toLocaleString()}`}
            label="sqft"
          />
          <PropertyMetric
            icon={HDBuiltIcon}
            value={`Built ${yearBuilt}`}
            label=""
          />
          <PropertyMetric icon={HDBathIcon} value={baths} label="Baths" />
          <PropertyMetric icon={HDLotIcon} value={lotSize} label="lot" />
          <PropertyMetric
            icon={HDCarIcon}
            value={carSpaces}
            label="Car Attached"
          />
        </div>

        {/* Comparison Metrics */}
        <div className="border-b px-2 py-4">
          <ComparisonMetric
            label="Average Price"
            amount={averagePrice.amount}
            percentage={averagePrice.percentage}
            trend={averagePrice.trend}
          />
          <ComparisonMetric
            label="Average sqft"
            amount={averageSqft.amount}
            percentage={averageSqft.percentage}
            trend={averageSqft.trend}
          />
          <div className="flex items-center justify-between py-1">
            <span className="text-muted-foreground text-sm">Average Age:</span>
            <div className="flex items-center gap-2">
              {averageAge.trend === "up" ? (
                <span className="font-bold text-green-500">↑</span>
              ) : (
                <span className="font-bold text-red-500">↓</span>
              )}
              <span
                className={`text-sm font-medium ${averageAge.trend === "up" ? "text-green-600" : "text-red-600"}`}
              >
                {averageAge.amount}
              </span>
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className="p-4">
          <div className="relative h-32 overflow-hidden rounded-lg bg-gray-100">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-green-100">
              {/* Simplified map representation */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">
                  S
                </div>
              </div>
              <div className="absolute right-2 bottom-2 rounded bg-white px-2 py-1 text-xs font-medium">
                Distance: {distance}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
