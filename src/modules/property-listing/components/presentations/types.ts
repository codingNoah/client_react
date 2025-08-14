export type Template = {
  id: string;
  title: string;
  category: string;
  pages: number;
  thumbnail: string;
  isFavorite: boolean;
  isBookmarked: boolean;
};

export type Category = { id: string; name: string; count: number };

