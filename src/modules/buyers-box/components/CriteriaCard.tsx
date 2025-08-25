"use client";
import React from "react";

interface CriteriaCardProps {
  icon: React.ReactNode;
  primaryText: string;
  secondaryText: string;
}

export default function CriteriaCard({
  icon,
  primaryText,
  secondaryText,
}: CriteriaCardProps) {
  return (
    <div className="text-center rounded-2xl flex flex-col justify-center items-center h-20 sm:h-24 md:h-[102px] bg-[#FAFAFC] dark:bg-card border border-border gap-1 sm:gap-2 pt-3 pb-3 sm:pt-4 sm:pb-4">
      <div className="text-muted-foreground">
        {icon}
      </div>
      <div className="font-semibold text-foreground text-xs sm:text-sm">
        {primaryText}
      </div>
      <div className="text-xs text-muted-foreground">
        {secondaryText}
      </div>
    </div>
  );
}
