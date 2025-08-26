"use client";
import React from "react";

interface TagProps {
  text: string;
  colorScheme?: 'blue' | 'red' | 'light-blue' | 'green' | 'orange' | 'co-living' | 'short-term' | 'mid-term';
  size?: 'sm' | 'md';
}

const colorSchemeClasses = {
  blue: 'bg-primary/10 text-primary border-primary/20 dark:bg-primary/20 dark:text-primary dark:border-primary/30',
  red: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700',
  'light-blue': 'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-primary/30',
  green: 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700',
  orange: 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-700',
  'co-living': 'bg-primary/5 text-[#096E9B] border-primary/20',
  'short-term': 'bg-red-50 text-[#B41E32] border-red-200',
  'mid-term': 'bg-primary/5 text-[#0047B3] border-primary/20',
};

const sizes = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
};

export default function Tag({ text, colorScheme = 'default', size = 'default' }: TagProps) {
  const baseClasses = "inline-flex items-center justify-center rounded-md font-poppins font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";
  return (
    <span className={`
      inline-flex items-center justify-center rounded-md border font-medium
      ${colorSchemeClasses[colorScheme]}
      ${sizes[size]}
    `}>
      {text}
    </span>
  );
}
