import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { ExtendedComp } from "../../libs/type"
import { Home, DollarSign, User, Info, Bed, Bath, Square, Calendar, Car, BarChart3, MapPin, PinIcon } from "lucide-react"
import { HDBathIcon, HDBedIcon, HDBuiltIcon, HDCarIcon, HDLotIcon, HDSqFtIcon } from "@/components/icons/CustomIcons"



const PropertyMetric = ({
    icon: Icon,
    value,
    label,
}: {
    icon: any
    value: string | number
    label: string
}) => (
    <div
        className="flex items-center gap-1 text-sm text-muted-foreground truncate"
        title={`${value} ${label}`}
    >
        <Icon className="h-4 w-4" />
        <span>
            {value} {label}
        </span>
    </div>
)

const ComparisonMetric = ({
    label,
    amount,
    percentage,
    trend,
}: {
    label: string
    amount: string
    percentage: number
    trend: "up" | "down"
}) => (
    <div className="flex items-center justify-between py-1">
        <span className="text-sm text-muted-foreground">{label}:</span>
        <div className="flex items-center gap-2">
            {trend === "up" ? (
                <span className="text-green-500 font-bold">↑</span>
            ) : (
                <span className="text-red-500 font-bold">↓</span>
            )}
            <span
                className={`text-sm font-medium ${trend === "up" && label === "Average sqft" ? "text-green-600" : "text-red-600"
                    }`}
            >
                {amount} ({percentage}%)
            </span>
        </div>
    </div>
)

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
    imageUrl = "https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=1600&auto=format&fit=crop";

    const priceTagBg = activeTab === "SoldComps" ? source === "legacy" ? "bg-green-50" : "bg-blue-50" : "bg-white";
    const priceTagBorder = activeTab === "SoldComps" ? source === "legacy" ? "border-2 border-green-500" : "border-2 border-blue-500" : "border-0"

    return (
        <Card className="w-full h-full mx-auto overflow-hidden gap-4 p-0 min-w-[300px] border-2 border-[#4a90e2] shadow-[0px_0px_0px_10px_rgba(17,121,236,0.2)]">
            {/* Property Image with Overlays */}
            <div className="relative bg-gradient-to-br from-purple-200 to-blue-200">
                <img src={imageUrl || "/placeholder.svg"} alt="Property" className="object-cover" />

                {/* Price Tag */}
                <div className="absolute top-2 left-2">
                    <div className={`rounded-lg px-1 py-0.5 ${priceTagBg} ${priceTagBorder}`}>
                        <span className="font-normal text-xs">{price}</span>
                    </div>
                </div>

                {/* Score and Pin Icon */}
                <div className="absolute top-2 right-2 flex items-center gap-1">
                    <div className="bg-white rounded-lg px-3 py-1 flex items-center gap-2">
                        <BarChart3 className="h-3 w-3" />
                        <span className="font-normal text-xs">{score}</span>
                    </div>
                    <div className="bg-white rounded-[6px] p-1">
                        <PinIcon className="h-3 w-3 text-[#141B34]" />
                    </div>
                </div>

                {/* Status Badge */}
                <div className="absolute bottom-2 left-2">
                    <Badge
                        variant="default"
                        className={`
              ${status === "Sold" ? "bg-red-100 border border-red-500 text-red-500" : ""}
              ${status === "Active" ? "bg-green-100 border border-green-500 text-green-500" : ""}
              ${status === "Pending" ? "bg-orange-100 border border-orange-500 text-orange-500" : ""}
              ${!["Sold", "Active", "Pending"].includes(status) ? "bg-white text-black" : ""}
            `}
                    >
                        {status}
                    </Badge>
                </div>

                {/* Map and App Icons */}
                <div className="absolute bottom-4 right-4 flex gap-2">
                    <div className="bg-white rounded-lg p-2">
                        <MapPin className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="bg-white rounded-lg p-2">
                        <Home className="h-4 w-4 text-red-600" />
                    </div>
                </div>
            </div>

            <CardContent className="p-0">
                <div className="text-white px-2.5 py-1 text-sm font-medium bg-[#1179ec] max-w-fit ml-4 mb-2 rounded">
                    Subject Property
                </div>
                {/* Address */}
                <div className="px-4 pb-2">
                    <h2 className="text-xl font-normal">{address}</h2>
                </div>

                {/* Navigation Tabs */}
                <div className="flex border-b">
                    <Button variant="ghost" size="sm" className="flex-1 rounded-none border-b-2 border-blue-600 text-blue-600">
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
                <div className="py-4 px-2 grid grid-cols-3 gap-2 border-b-1 border-gray-200">
                    <PropertyMetric icon={HDBedIcon} value={beds} label="Beds" />
                    <PropertyMetric icon={HDSqFtIcon} value={`${sqft.toLocaleString()}`} label="sqft" />
                    <PropertyMetric icon={HDBuiltIcon} value={`Built ${yearBuilt}`} label="" />
                    <PropertyMetric icon={HDBathIcon} value={baths} label="Baths" />
                    <PropertyMetric icon={HDLotIcon} value={lotSize} label="lot" />
                    <PropertyMetric icon={HDCarIcon} value={carSpaces} label="Car Attached" />
                </div>

                {/* Comparison Metrics */}
                <div className="px-2 py-4 border-b">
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
                        <span className="text-sm text-muted-foreground">Average Age:</span>
                        <div className="flex items-center gap-2">
                            {averageAge.trend === "up" ? (
                                <span className="text-green-500 font-bold">↑</span>
                            ) : (
                                <span className="text-red-500 font-bold">↓</span>
                            )}
                            <span className={`text-sm font-medium ${averageAge.trend === "up" ? "text-green-600" : "text-red-600"}`}>
                                {averageAge.amount}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Map Section */}
                <div className="p-4">
                    <div className="h-32 bg-gray-100 rounded-lg relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-green-100">
                            {/* Simplified map representation */}
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                <div className="bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                                    S
                                </div>
                            </div>
                            <div className="absolute bottom-2 right-2 bg-white rounded px-2 py-1 text-xs font-medium">
                                Distance: {distance}
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
