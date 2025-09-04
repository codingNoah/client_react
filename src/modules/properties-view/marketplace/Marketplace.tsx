import { PropertyMap } from "@/components/maps/PropertyMap";
import { EnhancedInput } from "@/components/shared/EnhancedInput";
import { useGoogleMapsApi } from "@/context/useGoogleMapsApi";
import { User, Search, MapPin } from "lucide-react";
import {
  BedsBathsFilterPopover,
  DealTypeFilterPopover,
  HomeTypeFilterPopover,
  PriceFilterPopover,
} from "./components";
import DefaultPropertyCard from "../components/DefaultPropertyCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Property } from "@/redux/api/property/propertyTypes";

export default function Marketplace() {
  const { apiKey, ready: mapsReady, error } = useGoogleMapsApi();
  const prop: Property = {
    location: "New York, NY",
    city: "New York",
    dealType: "cash",
    propertyID: "is123",
    bathrooms: "2",
    bedrooms: "3",
    images: [{ s3_key: "https://via.placeholder.com/150" }],
    state: "NY",
    propertyStatus: "archived",
    street: "5th Ave",
    userID: "user123",
    zipCode: "10001",
  };

  return (
    <div className="bg-card flex h-full w-full flex-col gap-4 p-4">
      <div className="flex items-center gap-4">
        <EnhancedInput
          placeholder="Search By Name"
          leftElement={<MapPin className="h-5 w-5 text-red-500" />}
          rightElement={<Search className="text-muted-foreground h-5 w-5" />}
          containerClassName="w-full sm:w-auto flex-1 max-w-lg"
        />
        <DealTypeFilterPopover />
        <PriceFilterPopover />
        <BedsBathsFilterPopover />
        <HomeTypeFilterPopover />
      </div>
      <div className="flex w-full flex-1 gap-4">
        <div className="bg-muted/30 min-h-full w-1/2 flex-1/2 rounded-xl border p-1">
          <div className="h-full w-full overflow-hidden rounded-lg">
            {!apiKey && (
              <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
                Missing Google Maps API key
              </div>
            )}
            {apiKey && error && (
              <div className="text-destructive flex h-full items-center justify-center text-sm">
                Failed to load map
              </div>
            )}
            {apiKey && !mapsReady && (
              <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
                Loading map...
              </div>
            )}
            {apiKey && mapsReady && (
              <PropertyMap
                options={{
                  fullscreenControl: true,
                  streetViewControl: true,
                  mapTypeControl: true,
                }}
              />
            )}
          </div>
        </div>
        <div className="flex-1/2p-4 w-1/2">
          <ScrollArea className="h-[80dvh]">
            <div className="grid grid-cols-2 gap-4">
              <DefaultPropertyCard property={prop} />
              <DefaultPropertyCard property={prop} />
              <DefaultPropertyCard property={prop} />
              <DefaultPropertyCard property={prop} />
              <DefaultPropertyCard property={prop} />
              <DefaultPropertyCard property={prop} />
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
