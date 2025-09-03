import React from "react";
import type {
  DealType,
  CreativeStructure,
} from "@/modules/property-listing/lib/dealStructureType";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface DealStructureBadgesProps {
  dealType?: DealType;
  creativeStructure?: CreativeStructure;
  className?: string;
}

// Single badge variant (mimics ExpertiseBadge pattern) showing only the active type/structure
export const DealStructureBadges: React.FC<DealStructureBadgesProps> = ({
  dealType,
  creativeStructure,
  className,
}) => {
  if (!dealType) return null;

  let label = "";
  let classes = "";

  if (dealType === "cash") {
    label = "Cash";
    classes = "bg-emerald-50 text-emerald-600 border-emerald-500 border";
  } else {
    switch (creativeStructure) {
      case "subject_to":
        label = "SubTo";
        break;
      case "hybrid":
        label = "Hybrid";
        break;
      case "seller_finance":
        label = "Seller Finance";
        break;
      default:
        label = "Creative"; // fallback
    }
    classes = "bg-blue-50 text-blue-600 border-blue-500 border";
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-xl px-4 py-2 text-sm font-semibold",
        classes,
        className,
      )}
    >
      {label}
    </Badge>
  );
};

export default DealStructureBadges;
