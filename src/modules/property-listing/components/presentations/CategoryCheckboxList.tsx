"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

export type CategoryItem = { id: string; name: string; count: number };

interface CategoryCheckboxListProps {
  title?: string;
  categories: CategoryItem[];
  selected: string[];
  onChange: (nextSelected: string[]) => void;
}

export function CategoryCheckboxList({ title, categories, selected, onChange }: CategoryCheckboxListProps) {
  const toggle = (id: string) => {
    const set = new Set(selected);
    if (set.has(id)) set.delete(id); else set.add(id);
    onChange(Array.from(set));
  };

  return (
    <div>
      {title && <h3 className="font-medium text-sm text-muted-foreground mb-3 px-3">{title}</h3>}
      <div className="space-y-1">
        {categories.map((category) => {
          const isChecked = selected.includes(category.id);
          return (
            <label
              key={category.id}
              className="w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors hover:bg-muted cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Checkbox checked={isChecked} onCheckedChange={() => toggle(category.id)} />
                <span className="text-sm">{category.name}</span>
              </div>
              <Badge variant="outline" className="text-xs">
                {category.count}
              </Badge>
            </label>
          );
        })}
      </div>
    </div>
  );
}

