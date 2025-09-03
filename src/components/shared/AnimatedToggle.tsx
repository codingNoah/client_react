"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  useEffect,
  useRef,
  useId,
  useLayoutEffect,
  useState,
  useCallback,
  memo,
} from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export interface ToggleOption {
  value: string;
  label: string;
}

interface AnimatedToggleProps {
  options: ToggleOption[];
  value?: string; // controlled value; if omitted component becomes uncontrolled
  onChange: (value: string) => void; // always called on user change; for uncontrolled we also emit initial once
  className?: string; // external classes for the container
  itemClassName?: string; // external classes for each item (e.g. height)
}
function AnimatedToggleComponent({
  options,
  value,
  onChange,
  className,
  itemClassName,
}: AnimatedToggleProps) {
  const layoutScopeId = useId();

  // Controlled vs uncontrolled handling
  const isControlled = value !== undefined && value !== null;
  const [internalValue, setInternalValue] = useState(() => options[0]?.value);
  const currentValue = isControlled ? value : internalValue;

  // Emit initial value for uncontrolled once (mimics old auto-select but without overriding a controlled parent)
  const didInit = useRef(false);
  useEffect(() => {
    if (!didInit.current && !isControlled && currentValue) {
      didInit.current = true;
      onChange(currentValue);
    }
  }, [isControlled, currentValue, onChange]);

  // If options change and current value no longer exists, fall back to first option
  useEffect(() => {
    if (!options.find((o) => o.value === currentValue)) {
      const next = options[0]?.value;
      if (!isControlled) setInternalValue(next);
      if (next) onChange(next);
    }
  }, [options, currentValue, isControlled, onChange]);

  // Indicator positioning (pixel perfect, prevents mismatch)
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
  } | null>(null);

  const computeIndicator = useCallback(() => {
    const el = itemRefs.current[currentValue ?? ""];
    const container = containerRef.current;
    if (el && container) {
      setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
    }
  }, [currentValue]);

  useLayoutEffect(() => {
    computeIndicator();
  }, [computeIndicator, options.length]);

  // Recompute on resize
  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(() => computeIndicator());
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [computeIndicator]);

  const handleValueChange = useCallback(
    (next: string) => {
      if (!next) return; // prevent clearing
      if (!isControlled) setInternalValue(next);
      if (next !== currentValue) onChange(next);
    },
    [isControlled, currentValue, onChange],
  );

  return (
    <ToggleGroup
      ref={containerRef as any}
      type="single"
      value={currentValue}
      onValueChange={handleValueChange}
      className={`bg-input/30 dark:bg-input relative grid w-full gap-2 rounded-lg p-1 ${className ?? ""}`}
      style={{
        gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
      }}
    >
      <AnimatePresence>
        {indicator && currentValue && (
          <motion.div
            key={currentValue}
            layoutId={`active-indicator-${layoutScopeId}`}
            className="bg-background ring-primary absolute top-1 bottom-1 z-0 rounded-lg shadow-sm ring-2"
            initial={false}
            animate={{ left: indicator.left, width: indicator.width }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          />
        )}
      </AnimatePresence>
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          aria-label={`Toggle ${option.label}`}
          ref={(el) => {
            itemRefs.current[option.value] = el;
          }}
          className={`text-muted-foreground data-[state=on]:text-foreground relative z-10 rounded-lg px-5 font-medium transition-colors ${
            itemClassName ?? "h-8"
          }`}
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export const AnimatedToggle = memo(AnimatedToggleComponent);
export default AnimatedToggle;
