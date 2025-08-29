import React from "react";
import PlaceHolderPropertyImage from "@/assets/images/placeholder_property.png";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface PropertyImageProps {
  src?: string | null;
  alt?: string;
  className?: string; // applied to Avatar
  loading?: "lazy" | "eager";
}

export const PropertyImage: React.FC<PropertyImageProps> = ({
  src,
  alt = "Property image",
  className,
  loading = "lazy",
}) => {
  const [errored, setErrored] = React.useState(false);

  const showImage = src && !errored;

  return (
    <Avatar className={cn("h-full w-full rounded-lg", className)}>
      {showImage ? (
        <AvatarImage
          src={src ?? undefined}
          alt={alt}
          loading={loading}
          onError={() => setErrored(true)}
          className="h-full w-full object-cover"
        />
      ) : null}
      <AvatarFallback className="bg-gray-200 p-0">
        <img
          src={PlaceHolderPropertyImage}
          alt="No image"
          className="h-full w-full object-cover"
          draggable={false}
        />
      </AvatarFallback>
    </Avatar>
  );
};
