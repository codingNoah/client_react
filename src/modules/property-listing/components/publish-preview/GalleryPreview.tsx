"use client";

import ExternalLinks, {
  type ExternalLinkItem,
} from "@/components/shared/ExternalLinks";

// Ordered image list. First = hero, rest flow right then wrap below automatically.
const images: string[] = [
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1523217582562-09d0def993a6?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1505839673365-e3971f8d9184?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1505839673365-e3971f8d9184?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1505839673365-e3971f8d9184?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1502673530728-f79b4cab31b1?auto=format&fit=crop&w=1600&q=80",
];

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
export default function GalleryPreview({ images }: { images: string[] }) {
  if (!images.length) return null;
  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6 lg:gap-3">
        {images.map((src, i) => {
          // Hero image spans multiple columns/rows; all images use aspect-video
          const heroClasses =
            "relative col-span-3 lg:col-span-3 lg:row-span-3 overflow-hidden rounded-xl flex";
          const cellClasses = "relative overflow-hidden rounded-xl flex";

          return (
            <div key={src + i} className={i === 0 ? heroClasses : cellClasses}>
              <div className="aspect-[16/10] w-full">
                <img
                  src={src}
                  alt={`Image ${i + 1}`}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              {i === 0 && (
                <div>
                  <ExternalLinks links={externalLinks} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
