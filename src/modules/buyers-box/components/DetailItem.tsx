"use client";
import React from "react";

interface DetailItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

export default function DetailItem({ icon, label, value }: DetailItemProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="text-muted-foreground">
        {icon}
      </div>
      <span className="font-poppins text-xs sm:text-sm text-foreground">
        {label}: <span className="font-semibold">{value}</span>
      </span>
    </div>
  );
}
