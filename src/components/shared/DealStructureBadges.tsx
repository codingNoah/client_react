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

const COLORS = {
  cash: { bg: "#F1FCF3", border: "#34C759", text: "#34C759", label: "Cash" },
  subject_to: {
    bg: "#F1FAFE",
    border: "#24B7F5",
    text: "#24B7F5",
    label: "SubTo",
  },
  hybrid: {
    bg: "#E6F0FF",
    border: "#3385FF",
    text: "#3385FF",
    label: "Hybrid",
  },
  seller_finance: {
    bg: "#E6F0FF",
    border: "#005CE6",
    text: "#005CE6",
    label: "Seller Finance",
  },
} as const;

export const DealStructureBadges: React.FC<DealStructureBadgesProps> = ({
  dealType,
  creativeStructure,
  className,
}) => {
  if (!dealType) return null;

  const config =
    dealType === "cash"
      ? COLORS.cash
      : (creativeStructure && COLORS[creativeStructure]) || COLORS.subject_to;

  return (
    <Badge
      variant="outline"
      className={cn(
        // rx in figma is 5 -> rounded-md is closest (rounded-lg = 8, rounded = 4)
        "rounded-lg border-2 px-4 py-2 text-sm font-semibold",
        className,
      )}
      style={{
        backgroundColor: config.bg,
        color: config.text,
        borderColor: config.border,
      }}
    >
      {config.label}
    </Badge>
  );
};

export default DealStructureBadges;
