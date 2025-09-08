import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { useFavoriteTemplateMutation, useListTemplateCategoriesQuery, useListTemplatesPagedQuery } from "@/redux/api/presentations/presentationsApi";

export type Scope = "public" | "org" | "mine";

export interface TemplatesLibraryState {
  scope: Scope;
  favoritesOnly: boolean;
  search: string;
  selectedBrowse: string[];
  activeCategory?: string;
  items: any[];
  nextCursor: string | null;
  isLoading: boolean;
  isFetching: boolean;
  categories: { id: string; name: string; count: number }[];
  mainCounts: { public: number; mine: number; favorites: number };
}

export interface TemplatesLibraryActions {
  setScope: (s: Scope) => void;
  setFavoritesOnly: (v: boolean) => void;
  setSearch: (q: string) => void;
  setSelectedBrowse: (ids: string[]) => void;
  loadMore: () => void;
  reset: () => void;
  toggleFavorite: (id: string, e?: React.MouseEvent) => Promise<void>;
}

export function useTemplatesLibrary(initialScope: Scope = "public") {
  const [scope, setScope] = useState<Scope>(initialScope);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [cursor, setCursor] = useState<string | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [selectedBrowse, setSelectedBrowse] = useState<string[]>([]);

  const activeCategory = useMemo(() => {
    if (selectedBrowse.length === 1) return selectedBrowse[0];
    return undefined;
  }, [selectedBrowse]);

  const listKey = useMemo(() => [scope, favoritesOnly ? 'fav' : 'all', (search || '').trim().toLowerCase(), activeCategory || ''].join('|'), [scope, favoritesOnly, search, activeCategory]);

  const { data: page, isLoading, isFetching } = useListTemplatesPagedQuery({
    scope,
    limit: 24,
    cursor,
    category: activeCategory,
    q: search || undefined,
    favoritesOnly,
  }, { refetchOnMountOrArgChange: true });

  const { data: categoryCounts } = useListTemplateCategoriesQuery({ scope, favoritesOnly });
  
  const { data: pubCats } = useListTemplateCategoriesQuery({ scope: "public", favoritesOnly: false });
  const { data: mineCats } = useListTemplateCategoriesQuery({ scope: "mine", favoritesOnly: false });
  const { data: favCats } = useListTemplateCategoriesQuery({ scope: "mine", favoritesOnly: true });

  
  const keyRef = useRef<string>(listKey);
  useEffect(() => { keyRef.current = listKey; }, [listKey]);
  useEffect(() => {
    if (!page) return;
    // Replace if new filter set; append if paging
    if (!cursor) {
      setItems([...page.items]);
    } else {
      setItems(prev => [...prev, ...page.items]);
    }
  }, [page, cursor]);

  // reset when filters change (except cursor)
  useEffect(() => {
    setCursor(null);
    setItems([]);
  }, [scope, favoritesOnly, search, activeCategory]);

  const [favoriteTemplate] = useFavoriteTemplateMutation();
  const toggleFavorite = useCallback(async (templateId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try { await favoriteTemplate(templateId).unwrap(); } catch {}
  }, [favoriteTemplate]);

  const loadMore = useCallback(() => {
    if (page?.nextCursor) setCursor(page.nextCursor);
  }, [page]);

  const reset = useCallback(() => {
    setCursor(null);
    setItems([]);
    setSelectedBrowse([]);
    setSearch("");
    setFavoritesOnly(false);
    setScope(initialScope);
  }, [initialScope]);

  const categories = useMemo(() => categoryCounts || [], [categoryCounts]);
  const mainCounts = useMemo(() => ({
    public: (pubCats || []).reduce((s, c) => s + (c.count || 0), 0),
    mine: (mineCats || []).reduce((s, c) => s + (c.count || 0), 0),
    favorites: (favCats || []).reduce((s, c) => s + (c.count || 0), 0),
  }), [pubCats, mineCats, favCats]);

  const state: TemplatesLibraryState = {
    scope,
    favoritesOnly,
    search,
    selectedBrowse,
    activeCategory,
    items,
    nextCursor: page?.nextCursor ?? null,
    isLoading,
    isFetching,
    categories,
    mainCounts,
  };

  const actions: TemplatesLibraryActions = {
    setScope,
    setFavoritesOnly,
    setSearch,
    setSelectedBrowse,
    loadMore,
    reset,
    toggleFavorite,
  };

  return { state, actions } as const;
}

