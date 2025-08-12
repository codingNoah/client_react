"use client";

import * as React from "react";
import { Check, X, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";

export interface OptionType {
  label: string;
  value: string;
}

interface MultiSelectProps {
  options: OptionType[];
  selected: string[];
  onChange: React.Dispatch<React.SetStateAction<string[]>>;
  /**
   * Class applied to the clickable trigger/button.
   */
  className?: string;
  /**
   * Class applied to the dropdown content (Command component).
   */
  contentClassName?: string;
  placeholder?: string;
  /**
   * If true, the selections will be collapsed into a single line,
   * showing the count of selected items.
   * @default false
   */
  collapseSelections?: boolean;
}

function MultiSelect({
  options,
  selected,
  onChange,
  className,
  contentClassName,
  placeholder = "Select options...",
  collapseSelections = true,
  ...props
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);

  const handleUnselect = (item: string) => {
    onChange(selected.filter((i) => i !== item));
  };

  return (
    <Popover open={open} onOpenChange={setOpen} {...props}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full justify-between",
            selected.length > 1 && !collapseSelections ? "h-full" : "h-10",
            className,
          )}
          onClick={() => setOpen(!open)}
        >
          <div className="flex flex-wrap items-center gap-1">
            {collapseSelections ? (
              <>
                {selected.length === 0 && placeholder}
                {selected.length === 1 && (
                  <Badge variant="secondary" className="mr-1">
                    {options.find((opt) => opt.value === selected[0])?.label}
                  </Badge>
                )}
                {selected.length > 1 && <>{selected.length} selected</>}
              </>
            ) : (
              <>
                {selected.length === 0 && placeholder}
                {selected.map((item) => {
                  const option = options.find((opt) => opt.value === item);
                  return (
                    <Badge key={item} variant="secondary" className="mr-1">
                      {option ? option.label : item}
                      <X
                        className="ml-1 h-3 w-3 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUnselect(item);
                        }}
                      />
                    </Badge>
                  );
                })}
              </>
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command className={contentClassName}>
          <CommandInput placeholder="Search ..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  onSelect={() => {
                    onChange(
                      selected.includes(option.value)
                        ? selected.filter((item) => item !== option.value)
                        : [...selected, option.value],
                    );
                    setOpen(true);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selected.includes(option.value)
                        ? "opacity-100"
                        : "opacity-0",
                    )}
                  />
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export { MultiSelect };
