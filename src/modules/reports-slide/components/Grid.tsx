import React from 'react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';

interface GridProps {
  width: number;
  height: number;
  gridSize: number;
  zoom: number;
}

export function Grid({ width, height, gridSize, zoom }: GridProps) {
  const { theme } = useTheme();

  const generateGridLines = () => {
    const lines = [];
    const adjustedGridSize = gridSize * zoom;

    for (let x = 0; x <= width; x += adjustedGridSize) {
      lines.push(
        <line
          key={`v-${x}`}
          x1={x}
          y1={0}
          x2={x}
          y2={height}
          stroke={theme === 'dark' ? '#374151' : '#e5e7eb'}
          strokeWidth={0.5}
          opacity={0.5}
        />
      );
    }

    for (let y = 0; y <= height; y += adjustedGridSize) {
      lines.push(
        <line
          key={`h-${y}`}
          x1={0}
          y1={y}
          x2={width}
          y2={y}
          stroke={theme === 'dark' ? '#374151' : '#e5e7eb'}
          strokeWidth={0.5}
          opacity={0.5}
        />
      );
    }

    return lines;
  };

  return (
    <svg
      className="absolute pointer-events-none"
      width={width}
      height={height}
      style={{
        left: 0, 
        top: 0,  
      }}
    >
      {generateGridLines()}
    </svg>
  );
} 