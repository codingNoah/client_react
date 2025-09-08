"use client";
import React from "react";

interface InfoCardProps {
  icon?: React.ReactNode;
  value: string | number;
  label: string;
}

export default function InfoCard({
  icon,
  value,
  label,
}: InfoCardProps) {
  return (
    <div className="text-center p-2 sm:p-3 rounded-lg flex flex-col justify-center items-center w-full lg:w-[200px] xl:w-full 2xl:w-[200px] h-16 sm:h-20 md:h-24 lg:h-[100px] xl:h-28 2xl:h-[100px] bg-[var(--color-surface-3)] dark:bg-card border border-border min-w-0">
      <div className="font-poppins font-bold text-lg sm:text-xl md:text-2xl lg:text-[24px] xl:text-3xl 2xl:text-[24px] leading-tight sm:leading-[28px] md:leading-[32px] lg:leading-[32px] xl:leading-[36px] 2xl:leading-[24px] text-foreground">
        {value}
      </div>
      <div className="font-poppins text-xs sm:text-sm text-muted-foreground">
        {label}
      </div>
    </div>
  );
}
