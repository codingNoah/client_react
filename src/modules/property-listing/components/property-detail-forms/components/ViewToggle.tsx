"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Grid3X3, List } from "lucide-react";

export function ViewToggle({
  value,
  onChange,
}: {
  value: "list" | "grid";
  onChange: (v: "list" | "grid") => void;
}) {
  return (
    <div className="flex items-center gap-1 bg-gray-100 rounded-md p-1">
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", value === "list" && "bg-white shadow-sm")}
        onClick={() => onChange("list")}
      >
        <List className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", value === "grid" && "bg-white shadow-sm")}
        onClick={() => onChange("grid")}
      >
        <Grid3X3 className="h-4 w-4" />
      </Button>
    </div>
  );
}

