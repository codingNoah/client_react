import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { Property } from "@/redux/api/property/propertyTypes";
import { Bath, BedDoubleIcon, Expand, MapPin } from "lucide-react";
import { DealStructureBadges } from "@/components/shared/DealStructureBadges";
import { S3Image } from "@/components/shared/S3Image";
import { FormatToNumber } from "@/lib/utils";

type DefaultPropertyCardProps = {
  property: Property;
  paymentType?: string;
};
export default function PropertyBaseCard({
  property,
  paymentType,
}: DefaultPropertyCardProps) {
  return (
    <div className="fl relative flex w-full flex-col gap-2">
      <div className="relative h-[13rem] w-full">
        <AspectRatio className="h-[13rem] w-full">
          <Avatar className="h-full w-full rounded-lg">
            <S3Image
              s3Key={
                property.images?.length ? property.images[0].s3_key : undefined
              }
              variant="property"
            />
          </Avatar>
        </AspectRatio>

        {/* Payment Type Overlay */}
        {paymentType && (
          <div className="absolute bottom-2 left-2">
            <DealStructureBadges
              dealType={paymentType.toLowerCase() as "cash" | "creative"}
              className="h-[30px] w-[69px] text-xs"
            />
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <MapPin className="h-5 w-5 text-red-500" />
        <span className="text-muted-foreground text-sm">
          {property.location}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <BedDoubleIcon className="h-5 w-5 text-orange-500" />
          <span className="text-muted-foreground text-sm">
            {property.bedrooms
              ? FormatToNumber({ input: property.bedrooms })
              : "N/A"}{" "}
            Beds
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Bath className="h-5 w-5 text-blue-500" />
          <span className="text-muted-foreground text-sm">
            {property.bathrooms
              ? FormatToNumber({ input: property.bathrooms })
              : "N/A"}{" "}
            Baths
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Expand className="h-5 w-5 text-green-500" />
          <span className="text-muted-foreground text-sm">
            {property.propertySize
              ? FormatToNumber({ input: property.propertySize })
              : "N/A"}{" "}
            sqft
          </span>
        </div>
      </div>
      <div className="absolute top-1 left-1">
        <Badge className="bg-card/50 text-card-foreground">$1,000,999</Badge>
      </div>
      <div className="absolute bottom-16 left-1">
        <DealStructureBadges
          dealType={property.dealType}
          creativeStructure={property.creativeStructure}
        />
      </div>
    </div>
  );
}
export function PropertyBaseCardMobile({
  children,
}: {
  children?: React.ReactNode;
}) {
  return (
    <div className="relative flex w-full items-center gap-2">
      <div className="w-24">
        <AspectRatio className="h-full">
          <Avatar className="h-full w-full rounded-lg">
            <AvatarImage
              src="https://placeholders.io/400/300/modern+home?style=photographic&seed=42"
              className="h-full w-full object-cover"
            />
            <AvatarFallback className="bg-gray-200">
              <img
                src="https://i.pravatar.cc/150?u=a042581f4e29026704d"
                alt="No Image"
                className="h-full w-full object-cover"
              />
            </AvatarFallback>
          </Avatar>
        </AspectRatio>
      </div>
      <div className="flex grow flex-col gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-red-500" />
          <span className="text-muted-foreground text-sm">
            123 Main St, City, State
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <BedDoubleIcon className="h-5 w-5 text-orange-500" />
            <span className="text-muted-foreground text-sm">2 Bed</span>
          </div>
          <div className="flex items-center gap-2">
            <Bath className="h-5 w-5 text-blue-500" />
            <span className="text-muted-foreground text-sm">2 Baths</span>
          </div>
          <div className="flex items-center gap-2">
            <Expand className="h-5 w-5 text-green-500" />
            <span className="text-muted-foreground text-sm">2,230 sqft</span>
          </div>
        </div>
        {children}
      </div>
      <div className="absolute top-1 left-1">
        <Badge className="bg-card/50 text-card-foreground">$1,000,999</Badge>
      </div>
    </div>
  );
}
