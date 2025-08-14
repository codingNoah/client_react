"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useId } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export interface ToggleOption {
  value: string;
  label: string;
}

interface AnimatedToggleProps {
  options: ToggleOption[];
  value?: string; // when not provided, first option will be auto-selected
  onChange: (value: string) => void;
  className?: string; // external classes for the container
  itemClassName?: string; // external classes for each item (e.g. height)
}

export function AnimatedToggle({
  options,
  value,
  onChange,
  className,
  itemClassName,
}: AnimatedToggleProps) {
  // Auto-select first option once if no value is provided initially
  const layoutScopeId = useId();
  const didInit = useRef(false);
  useEffect(() => {
    if (!didInit.current) {
      didInit.current = true;
      if ((!value || value === "") && options.length > 0) {
        onChange(options[0].value);
      }
    }
  }, [value, options, onChange]);

  const selectedValue = value && value !== "" ? value : undefined;
  const activeIndex = options.findIndex(
    (option) => option.value === selectedValue,
  );

  const handleValueChange = (next: string) => {
    // Prevent deselecting; ignore empty string emitted by the group when toggling off
    if (!next) return;
    onChange(next);
  };

  return (
    <ToggleGroup
      type="single"
      value={selectedValue}
      onValueChange={handleValueChange}
      className={`bg-muted relative grid w-full rounded-lg p-1 ${className ?? ""}`}
      style={{
        gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
      }}
    >
      <AnimatePresence>
        <motion.div
          layoutId={`active-indicator-${layoutScopeId}`}
          className="bg-background ring-primary absolute top-1 right-1 bottom-1 left-1 z-0 rounded-lg shadow-sm ring-2"
          initial={false}
          animate={{ x: `${activeIndex * 100}%` }}
          style={{ width: `calc((100% - 0.5rem) / ${options.length})` }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      </AnimatePresence>

      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          aria-label={`Toggle ${option.label}`}
          className={`relative z-10 rounded-lg px-5 font-medium text-slate-500 transition-colors data-[state=on]:text-slate-900 ${
            itemClassName ?? "h-11"
          }`}
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export default AnimatedToggle;
