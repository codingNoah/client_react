import React from "react";
import type {
  DealType,
  CreativeStructure,
} from "@/modules/property-listing/lib/dealStructureType";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { MoreVertical } from "lucide-react";

interface DealStructureBadgesProps {
  dealType?: DealType;
  creativeStructure?: CreativeStructure;
  className?: string;
  showMore?: boolean;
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
  showMore,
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
        "group relative flex items-center rounded-lg border-2 px-4 py-2 text-sm font-semibold transition-colors",
        className,
      )}
      style={{
        backgroundColor: config.bg,
        color: config.text,
        borderColor: config.border,
      }}
    >
      {config.label}
      {showMore && (
        <span className="inline-flex w-0 overflow-hidden transition-all duration-200 group-hover:ml-2 group-hover:w-4">
          <MoreVertical className="h-4 w-4 flex-shrink-0 opacity-0 transition-opacity duration-150 group-hover:opacity-100" />
        </span>
      )}
    </Badge>
  );
};

export default DealStructureBadges;
