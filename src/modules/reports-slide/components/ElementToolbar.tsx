import React from 'react';
import { cn } from '@/lib/utils';
import type { SlideElement } from '../types/slideTypes';

interface ElementToolbarProps {
  element: SlideElement;
  onUpdate: (updates: Partial<SlideElement>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onLockToggle: () => void;
  onBringForward?: () => void;
  onSendBackward?: () => void;
  className?: string;
}

export function ElementToolbar({
  element,
  onUpdate,
  onDuplicate,
  onDelete,
  onLockToggle,
  onBringForward,
  onSendBackward,
  className,
}: ElementToolbarProps) {
  const isText = element.type === 'text';
  const isShape = element.type === 'shape' || element.type === 'line';
  const canFill = isShape || isText;

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value;
    if (isText) {
      onUpdate({ style: { ...(element as any).style, color } as any });
    } else if (isShape) {
      onUpdate({ style: { ...(element as any).style, fill: color } as any });
    }
  };

  const handleFontSize = (delta: number) => {
    if (!isText) return;
    const current = (element as any).style.fontSize || 14;
    const next = Math.max(8, Math.min(256, Math.round(current) + delta));
    onUpdate({ style: { ...(element as any).style, fontSize: next } as any });
  };

  const handleOpacity = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if (isText) {
      onUpdate({ style: { ...(element as any).style, opacity: value } as any });
    } else if (isShape) {
      onUpdate({ style: { ...(element as any).style, opacity: value } as any });
    }
  };

  return (
    <div
      className={cn(
        'pointer-events-auto inline-flex items-center gap-2 rounded-xl bg-white/90 p-2 shadow-lg ring-1 ring-black/10 backdrop-blur-md dark:bg-gray-900/90',
        className
      )}
    >
      {canFill && (
        <label className="flex items-center gap-2 rounded-lg border border-gray-200 px-2 py-1 text-xs dark:border-gray-700">
          <span className="text-gray-600 dark:text-gray-300">Color</span>
          <input type="color" className="h-6 w-6 cursor-pointer rounded" onChange={handleColorChange} value={(isText ? (element as any).style.color : (element as any).style.fill) || '#000000'} />
        </label>
      )}

      {isText && (
        <div className="flex items-center gap-1 rounded-lg border border-gray-200 px-2 py-1 text-xs dark:border-gray-700">
          <span className="text-gray-600 dark:text-gray-300">Size</span>
          <button className="rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => handleFontSize(-2)}>-</button>
          <span className="w-6 text-center">{Math.round((element as any).style.fontSize)}</span>
          <button className="rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => handleFontSize(+2)}>+</button>
        </div>
      )}

      <label className="flex items-center gap-2 rounded-lg border border-gray-200 px-2 py-1 text-xs dark:border-gray-700">
        <span className="text-gray-600 dark:text-gray-300">Opacity</span>
        <input type="range" min={0} max={1} step={0.01} value={((element as any).style?.opacity ?? 1)} onChange={handleOpacity} />
      </label>

      <div className="mx-1 h-6 w-px bg-gray-200 dark:bg-gray-700" />

      <button title="Duplicate" className="rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={onDuplicate}>⎘</button>
      <button title="Lock/Unlock" className="rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={onLockToggle}>{element.locked ? '🔒' : '🔓'}</button>

      {(onBringForward || onSendBackward) && (
        <div className="relative">
          <details className="group">
            <summary className="list-none rounded px-2 py-1 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800">Arrange ▾</summary>
            <div className="absolute right-0 mt-1 min-w-[140px] rounded-md border bg-white p-1 text-sm shadow dark:border-gray-700 dark:bg-gray-900">
              {onBringForward && (
                <button className="w-full text-left rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={onBringForward}>Bring forward</button>
              )}
              {onSendBackward && (
                <button className="w-full text-left rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={onSendBackward}>Send backward</button>
              )}
            </div>
          </details>
        </div>
      )}

      <button title="Delete" className="rounded px-2 py-1 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={onDelete}>🗑</button>
    </div>
  );
}

