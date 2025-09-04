import { AspectRatio } from "@/components/ui/aspect-ratio";
import ExternalLinks, {
  type ExternalLinkItem,
} from "@/components/shared/ExternalLinks";

import { PropertyImage } from "@/components/shared/PropertyImage";
import DealStructureBadges from "@/components/shared/DealStructureBadges";

type ImageGalleryProps = {
  images: string[];
  cashLabel?: string; // text inside the green pill
};
const externalLinks: ExternalLinkItem[] = [
  {
    type: "zillow",
    url: `https://www.zillow.com/homedetails/`,
    label: "View on Zillow",
  },
  {
    type: "google-maps",
    url: `https://www.google.com/maps/search/`,
    label: "View on Google Maps",
  },
];

export default function PublishedImageGallery({
  images,
  cashLabel = "Cash",
}: ImageGalleryProps) {
  const MIN_IMAGES = 4;
  const original = images || [];
  const padNeeded = Math.max(0, MIN_IMAGES - original.length);
  const padded = original.concat(Array.from({ length: padNeeded }, () => ""));

  const mainImage = padded[0];
  const thumbs = padded.slice(1, 4);
  const extraCount = Math.max(0, original.length - 4);

  return (
    <div className="grid w-full grid-cols-1 gap-2 md:grid-cols-5">
      {/* Main image */}
      <div className="md:col-span-4">
        <AspectRatio ratio={1.4} className="bg-muted">
          <div className="relative h-full w-full overflow-hidden rounded-lg bg-gray-100">
            <PropertyImage
              src={mainImage}
              alt="Property main"
              loading="eager"
              className="h-full w-full"
            />

            {/* Cash pill */}
            {cashLabel ? (
              <div className="absolute bottom-4 left-4">
                <DealStructureBadges
                  creativeStructure="subject_to"
                  dealType="cash"
                />
              </div>
            ) : null}

            {/* Bottom-center badges (optional) */}
            {/* {badgeIcons.length > 0 ? (
              <div className="absolute right-1 bottom-4 flex -translate-x-1/2 items-center gap-3">
                {badgeIcons.map((badge, idx) => {
                  const iconBox = (
                    <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-white/50 shadow-md ring-1 ring-black/5">
                      {badge.icon}
                    </div>
                  );

                  const withTooltip = (
                    <Tooltip key={idx}>
                      <TooltipTrigger asChild>
                        {badge.url ? (
                          <a
                            href={badge.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {iconBox}
                          </a>
                        ) : (
                          iconBox
                        )}
                      </TooltipTrigger>
                      <TooltipContent>{badge.name}</TooltipContent>
                    </Tooltip>
                  );

                  return withTooltip;
                })}
              </div>
            ) : null} */}
            <ExternalLinks links={externalLinks} />
          </div>
        </AspectRatio>
      </div>

      {/* Right thumbnails */}
      <div className="grid grid-cols-3 grid-rows-1 gap-2 md:grid-cols-1 md:grid-rows-3">
        {thumbs.map((src, i) => {
          const isLast = i === 2;
          return (
            <AspectRatio key={i} ratio={1.4}>
              <div className="relative h-full w-full overflow-hidden rounded-lg bg-gray-100">
                <PropertyImage
                  src={src}
                  alt={`Property thumb ${i + 1}`}
                  loading="lazy"
                  className="h-full w-full"
                />
                {/* +N overlay on the last thumb when there are more images */}
                {isLast && extraCount > 0 ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black to-transparent">
                    <span className="text-xl font-semibold text-white">
                      +{extraCount}
                    </span>
                  </div>
                ) : null}
              </div>
            </AspectRatio>
          );
        })}
      </div>
    </div>
  );
}
