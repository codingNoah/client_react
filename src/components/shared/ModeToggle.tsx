import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";

// Simple one-click theme toggle (light <-> dark)
export function ModeToggle({ size = "icon" }: { size?: "icon" | "default" }) {
  const { setTheme, theme } = useTheme() as {
    setTheme: (t: string) => void;
    theme?: string;
  };

  const handleToggle = () => {
    // Treat any non-dark (including system) as light -> switch to dark
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
  };

  return (
    <Button
      variant="outline"
      size={size}
      onClick={handleToggle}
      aria-label="Toggle theme"
      className="relative overflow-hidden"
    >
      {/* Sun (shown in light) */}
      <Sun className="h-5 w-5 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
      {/* Moon (shown in dark) */}
      <Moon className="absolute h-5 w-5 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
    </Button>
  );
}
