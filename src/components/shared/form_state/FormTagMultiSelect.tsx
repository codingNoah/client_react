"use client";

import * as React from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
} from "@/components/ui/form";
import type { OptionType } from "@/components/shared/MultiSelect";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FormTagMultiSelectProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  options: OptionType[];
  placeholder?: string;
  /** Show each tag individually instead of collapsed count (default true here for tag UX) */
  displayAll?: boolean;
  /** Allow user to create new arbitrary tags (not in options list) */
  creatable?: boolean;
  /** Transform newly created raw input into OptionType */
  createLabel?: (raw: string) => string;
  className?: string;
  /** Visual style: 'tags' (editable chips input) or 'toggle' (multi ToggleGroup buttons). */
  variant?: "tags" | "toggle";
  /** Extra class for each toggle item (variant=toggle). */
  itemClassName?: string;
}

/**
 * A specialized multi-select for tags (locations, labels, etc.).
 * If creatable is true, user can type a new entry and press Enter to add it.
 */
export function FormTagMultiSelect<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  options,
  placeholder = "Add...",
  // displayAll reserved for future (collapsed vs expanded chips)
  creatable = false,
  createLabel = (r) => r,
  className,
  variant = "tags",
  itemClassName,
}: FormTagMultiSelectProps<TFieldValues>) {
  const [search, setSearch] = React.useState("");
  const commandInputRef = React.useRef<HTMLInputElement | null>(null);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const selected: string[] = field.value || [];
        // Ensure all selected values appear even if not in base options (created tags)
        const baseMap = new Map(options.map((o) => [o.value, o]));
        selected.forEach((val) => {
          if (!baseMap.has(val)) baseMap.set(val, { value: val, label: val });
        });
        const mergedOptions = Array.from(baseMap.values());

        const addTag = (raw: string) => {
          const trimmed = raw.trim();
          if (!trimmed) return;
          const exists = selected.includes(trimmed);
          if (!exists) {
            field.onChange([...selected, trimmed]);
          }
          setSearch("");
          commandInputRef.current?.blur();
        };

        if (variant === "toggle") {
          return (
            <FormItem className={cn("space-y-1", className)}>
              {label && (
                <FormLabel className="text-muted-foreground text-sm">
                  {label}
                </FormLabel>
              )}
              <FormControl>
                <div className="flex flex-wrap gap-2">
                  {options.map((o) => {
                    const active = selected.includes(o.value);
                    return (
                      <button
                        type="button"
                        key={o.value}
                        onClick={() => {
                          field.onChange(
                            active
                              ? selected.filter((v) => v !== o.value)
                              : [...selected, o.value],
                          );
                        }}
                        className={cn(
                          "rounded-md border px-4 py-1 text-sm font-medium transition-colors",
                          "bg-card text-muted-foreground hover:bg-muted",
                          active &&
                            "bg-accent text-accent-foreground border-primary/50",
                          itemClassName,
                        )}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </FormControl>
              <FormMessage>{fieldState.error?.message}</FormMessage>
            </FormItem>
          );
        }

        // Default 'tags' variant
        return (
          <FormItem>
            {label && (
              <FormLabel className="text-muted-foreground text-sm">
                {label}
              </FormLabel>
            )}
            <FormControl>
              <div
                className={cn(
                  "flex min-h-10 flex-wrap items-center gap-1 rounded-md border px-2 py-1",
                  className,
                )}
              >
                {selected.length === 0 && (
                  <span className="text-muted-foreground/60 text-xs">
                    {placeholder}
                  </span>
                )}
                {selected.map((val) => (
                  <Badge
                    key={val}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {mergedOptions.find((o) => o.value === val)?.label || val}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() =>
                        field.onChange(selected.filter((s) => s !== val))
                      }
                    />
                  </Badge>
                ))}
                {creatable && (
                  <input
                    ref={commandInputRef}
                    className="flex-1 bg-transparent text-xs outline-none placeholder:text-xs"
                    value={search}
                    placeholder={selected.length ? "" : placeholder}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag(createLabel(search));
                      } else if (
                        e.key === "Backspace" &&
                        search === "" &&
                        selected.length
                      ) {
                        field.onChange(selected.slice(0, -1));
                      }
                    }}
                  />
                )}
              </div>
            </FormControl>
            <FormMessage>{fieldState.error?.message}</FormMessage>
          </FormItem>
        );
      }}
    />
  );
}

// Example:
// <FormTagMultiSelect control={form.control} name="criteria.locations" label="Locations" options={[]} creatable />
