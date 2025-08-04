import { AnimatePresence, motion } from "framer-motion";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface ToggleOption {
  value: string;
  label: string;
}

interface AnimatedToggleProps {
  options: ToggleOption[];
  value: string;
  onChange: (value: string) => void;
}

export function AnimatedToggle({
  options,
  value,
  onChange,
}: AnimatedToggleProps) {
  const activeOption = options.find((option) => option.value === value);

  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={onChange}
      className="bg-muted relative w-full grid-cols-2 gap-1 rounded-lg p-1"
    >
      <AnimatePresence>
        {activeOption && (
          <motion.div
            layoutId="active-indicator"
            className="bg-primary/30 absolute inset-0 z-0 h-full w-1/2 rounded-md shadow-md"
            initial={false}
            animate={{
              x: options.findIndex((opt) => opt.value === value) * 100 + "%",
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
        )}
      </AnimatePresence>
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          aria-label={`Toggle ${option.label}`}
          className="z-10 h-10 rounded-md border-transparent text-gray-500 transition-all data-[state=on]:text-black data-[state=on]:shadow-none"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
