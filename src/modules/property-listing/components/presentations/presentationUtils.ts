export const getRandomImageUrl = (width: number, height: number, seed: string | number) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`;

export type PresentationItem = {
  id: string;
  title: string;
  propertyId: string;
  type: string;
  pages: number;
  created: string;
  updated: string;
  views: number;
  thumbnail: string;
};

