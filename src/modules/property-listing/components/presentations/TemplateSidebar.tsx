import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";
import MakeFavorite from "@/assets/icons/templates/act_favorite.svg?react"
import MakeUnfavorite from "@/assets/icons/templates/active_favorite.svg?react"
import DefaultTemplate from "@/assets/icons/templates/default_templates.svg?react"
import Favorites from "@/assets/icons/templates/favorites.svg?react"
import MyTemplates from "@/assets/icons/templates/my_templates.svg?react"

export interface SidebarCategory { id: string; name: string; count: number }

export function TemplateSidebar({
  scope,
  onScopeChange,
  categories,
  selectedBrowse,
  onBrowseChange,
  counts,
  favoritesActive,
  onFavoritesChange,
}: {
  scope: "public" | "org" | "mine";
  onScopeChange: (s: "public" | "org" | "mine") => void;
  categories: SidebarCategory[];
  selectedBrowse: string[];
  onBrowseChange: (ids: string[]) => void;
  counts: { public: number; mine: number; favorites: number };
  favoritesActive: boolean;
  onFavoritesChange: (active: boolean) => void;
}) {
  const main = [
    { id: "public", name: "Default Templates", icon: DefaultTemplate },
    { id: "mine", name: "My Templates", icon: MyTemplates },
    { id: "favorites", name: "Favorites", icon: Favorites },
  ];

  const handleMainClick = (id: string) => {
    if (id === "favorites") {
      onScopeChange("mine");
      onFavoritesChange(true);
      onBrowseChange([]);
      return;
    }
    onFavoritesChange(false);
    onScopeChange(id as any);
    onBrowseChange([]);
  };

  const toggleBrowse = (id: string) => {
    const set = new Set(selectedBrowse);
    if (set.has(id)) set.delete(id); else set.add(id);
    onBrowseChange(Array.from(set));
  };

  return (
    <div className="w-72 h-[77vh] border border-border rounded-2xl overflow-hidden bg-card">
      <ScrollArea className="h-full">
        <div className="p-4 space-y-6">
          <div className="space-y-2">
            {main.map((m) => {
              const isActive = (() => {
                if (m.id === "public") return scope === "public";
                if (m.id === "mine") return scope === "mine" && !favoritesActive;
                if (m.id === "favorites") return favoritesActive;
                return false;
              })();
              return (
              <button
                key={m.id}
                onClick={() => handleMainClick(m.id)}
                className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors ${
                  isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                }`}
              >
                <div className="flex items-center gap-3">
                  <m.icon className="h-4 w-4" />
                  <span className="font-medium text-sm">{m.name}</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {m.id === "public" ? counts.public : m.id === "mine" ? counts.mine : counts.favorites}
                </Badge>
              </button>
            );})}
          </div>

          <div>
            <div className="text-xs text-muted-foreground mb-5">Browse Categories</div>
            <div className="space-y-6">
              {categories.map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={selectedBrowse.includes(c.id)} onChange={() => toggleBrowse(c.id)} />
                  <span className="flex-1">{c.name}</span>
                  <Badge variant="secondary" className="text-xs">{c.count}</Badge>
                </label>
              ))}
            </div>
          </div>

          <div className="w-full text-sm border-border border-2 border-dashed rounded-lg bg-muted">
            <span className="flex items-center justify-start gap-2  px-4 py-2 rounded-md cursor-pointer select-none">
              <Plus className="h-4 w-4" />
              Create Custom Template
            </span>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

