"use client";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { ChevronDown, Pencil } from "lucide-react";
import React from "react";

interface PreviewSectionContainerProps {
  title: string;
  children: React.ReactNode;
  onEdit: () => void;
  defaultOpen?: boolean;
}

export default function PreviewSectionContainer({
  title,
  children,
  onEdit,
  defaultOpen = true,
}: PreviewSectionContainerProps) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);

  const handleEditClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onEdit();
  };

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="rounded-lg border"
    >
      <CollapsibleTrigger className="w-full">
        <div className="flex cursor-pointer items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <ChevronDown
              className={cn(
                "h-5 w-5 transform transition-transform duration-300",
                isOpen ? "rotate-180" : "",
              )}
            />
            <h2 className="text-lg font-semibold">{title}</h2>
          </div>
          <Button variant="outline" onClick={handleEditClick}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden">
        <div className="px-4 pb-4">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}
