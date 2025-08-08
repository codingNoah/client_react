import React from 'react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';

interface RulersProps {
  width: number;
  height: number;
  zoom: number;
  mousePosition: { x: number; y: number };
  stageSize: { width: number; height: number };
  contentPosition: { x: number; y: number; width: number; height: number };
}

export function Rulers({ width, height, zoom, mousePosition, stageSize, contentPosition }: RulersProps) {
  const { theme } = useTheme();
  const rulerSize = 20;

  // Calculate stage position (centered in container)
  const stageLeft = (width - stageSize.width) / 2;
  const stageTop = (height - stageSize.height) / 2;

  // Generate ticks for horizontal ruler
  const generateHorizontalTicks = () => {
    const ticks = [];
    const maxTicks = Math.ceil(width / 10) + 1;
    
    for (let i = 0; i <= maxTicks * 10; i += 10) {
      if (i <= width) {
        ticks.push(i);
      }
    }
    return ticks;
  };

  // Generate ticks for vertical ruler
  const generateVerticalTicks = () => {
    const ticks = [];
    const maxTicks = Math.ceil(height / 10) + 1;
    
    for (let i = 0; i <= maxTicks * 10; i += 10) {
      if (i <= height) {
        ticks.push(i);
      }
    }
    return ticks;
  };

  const horizontalTicks = generateHorizontalTicks();
  const verticalTicks = generateVerticalTicks();

  return (
    <>
      {/* Corner piece */}
      <div
        className={cn(
          "absolute left-0 top-0 z-10 bg-background",
          "shadow-sm"
        )}
        style={{
          width: rulerSize,
          height: rulerSize,
        }}
      />

      {/* Horizontal Ruler */}
      <div
        className={cn(
          "absolute z-10 bg-background",
          "shadow-sm"
        )}
        style={{
          left: contentPosition.x,
          top: -2,
          width: contentPosition.width,
          height: rulerSize,
          marginTop: 4,
        }}
      >
        {horizontalTicks.map((tick) => {
          const isMajor = tick % 50 === 0;
          const isMedium = tick % 25 === 0 && !isMajor;
          const isMinor = tick % 5 === 0 && !isMedium && !isMajor;
          
          let tickHeight = 4; // Minor tick
          if (isMajor) tickHeight = 12;
          else if (isMedium) tickHeight = 8;
          else if (isMinor) tickHeight = 6;

          return (
            <React.Fragment key={tick}>
              <div
                className={cn(
                  "absolute top-0 border-r",
                  isMajor
                    ? "border-foreground/60"
                    : isMedium
                    ? "border-foreground/40"
                    : isMinor
                    ? "border-foreground/30"
                    : "border-foreground/20"
                )}
                style={{
                  left: tick,
                  height: tickHeight,
                  top: rulerSize - tickHeight, 
                }}
              />
              {isMajor && tick > 0 && (
                <div 
                  className="absolute text-xs font-medium text-foreground"
                  style={{ 
                    fontSize: '10px',
                    left: tick,
                    top: -4,
                    transform: 'translateX(-50%)'
                  }}
                >
                  {Math.floor(tick / 50)}
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* Mouse position indicator */}
        <div
          className="absolute top-0 w-px bg-blue-500 z-20"
          style={{
            left: mousePosition.x,
            height: rulerSize,
          }}
        />
      </div>

      {/* Vertical Ruler */}
      <div
        className={cn(
          "absolute z-10 bg-background",
          "shadow-sm"
        )}
        style={{
          left: 0,
          top: contentPosition.y,
          width: rulerSize,
          height: contentPosition.height,
          marginLeft: 4,
        }}
      >
        {verticalTicks.map((tick) => {
          const isMajor = tick % 50 === 0;
          const isMedium = tick % 25 === 0 && !isMajor;
          const isMinor = tick % 5 === 0 && !isMedium && !isMajor;
          
          let tickWidth = 4; // Minor tick
          if (isMajor) tickWidth = 12;
          else if (isMedium) tickWidth = 8;
          else if (isMinor) tickWidth = 6;

          return (
            <React.Fragment key={tick}>
              <div
                className={cn(
                  "absolute left-0 border-b",
                  isMajor
                    ? "border-foreground/60"
                    : isMedium
                    ? "border-foreground/40"
                    : isMinor
                    ? "border-foreground/30"
                    : "border-foreground/20"
                )}
                style={{
                  top: tick,
                  width: tickWidth,
                  left: rulerSize - tickWidth, 
                }}
              />
              {isMajor && tick > 0 && (
                <div 
                  className="absolute text-xs font-medium text-foreground"
                  style={{ 
                    fontSize: '10px',
                    top: tick,
                    left: 2,
                    transform: 'translateY(-50%) rotate(-90deg)',
                    transformOrigin: 'center'
                  }}
                >
                  {Math.floor(tick / 50)}
                </div>
              )}
            </React.Fragment>
          );
        })}

        <div
          className="absolute left-0 h-px bg-blue-500 z-20"
          style={{
            top: mousePosition.y,
            width: rulerSize,
          }}
        />
      </div>
    </>
  );
} 