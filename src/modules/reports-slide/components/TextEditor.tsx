import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

interface TextEditorProps {
  element: {
    id: string;
    position: { x: number; y: number };
    size: { width: number; height: number };
    content: string;
    style: {
      fontSize: number;
      fontFamily: string;
      fontWeight: string;
      color: string;
      textAlign: string;
      lineHeight: number;
      fontStyle: string;
      textDecoration: string;
    };
    rotation: number;
  };
  stageRef: any;
  containerSize: { width: number; height: number };
  slideWidth: number;
  slideHeight: number;
  baseScale: number;
  zoom: number;
  onSave: (content: string) => void;
  onCancel: () => void;
  onUpdate: (updates: any) => void;
  onEditorElementChange?: (el: HTMLDivElement | null) => void;
}

export function TextEditor({
  element,
  stageRef,
  containerSize,
  slideWidth,
  slideHeight,
  baseScale,
  zoom,
  onSave,
  onCancel,
  onUpdate,
  onEditorElementChange,
}: TextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const hasAutoFocusedRef = useRef(false);
  const [isPositioned, setIsPositioned] = useState(false);
  const initialText = useMemo(() => element.content || '', [element.content]);

  // rAF throttle for canvas updates
  const pendingFrame = useRef<number | null>(null);
  const schedule = (fn: () => void) => {
    if (pendingFrame.current != null) return;
    pendingFrame.current = requestAnimationFrame(() => {
      pendingFrame.current = null;
      fn();
    });
  };

  // Normalize view scale and font weight to match Konva rendering
  const viewScale = baseScale * zoom;
  const normalizedWeight = (() => {
    const w = element.style.fontWeight || 'normal';
    const n = parseInt(w as any, 10);
    return w === 'bold' || (!Number.isNaN(n) && n >= 600) ? 'bold' : 'normal';
  })();

  const focusCaretAtEndOnce = () => {
    if (hasAutoFocusedRef.current) return;
    hasAutoFocusedRef.current = true;
    // Ensure styles/position are applied before focusing
    requestAnimationFrame(() => {
      const el = editorRef.current;
      if (!el) return;
      el.focus();
      const sel = window.getSelection();
      if (!sel) return;
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    });
  };

  const positionEditor = () => {
    if (!editorRef.current || !stageRef.current) return;
    try {
      const stage = stageRef.current;
      const stageRect = stage.container().getBoundingClientRect();
      const groupX = (containerSize.width - slideWidth * baseScale * zoom) / 2;
      const groupY = (containerSize.height - slideHeight * baseScale * zoom) / 2;
      const scale = baseScale * zoom;
      const innerPadding = 8; // Konva text offset (x/y = 8) and width reduced by 16
      const pad = innerPadding * scale;
      const screenX = stageRect.left + groupX + (element.position.x * scale) + pad;
      const screenY = stageRect.top + groupY + (element.position.y * scale) + pad;
      const width = Math.max(1, (element.size.width - innerPadding * 2) * scale);
      const minHeight = Math.max(1, (element.size.height - innerPadding * 2) * scale);

      const el = editorRef.current;
      el.style.left = `${screenX}px`;
      el.style.top = `${screenY}px`;
      el.style.width = `${width}px`;
      el.style.height = 'auto';
      const contentHeight = Math.max(minHeight, el.scrollHeight);
      el.style.height = `${contentHeight}px`;
      el.style.transform = `rotate(${element.rotation}deg)`;
      el.style.transformOrigin = 'top left';
      el.style.display = 'block';
      el.style.visibility = 'visible';
      el.style.opacity = '1';
      setIsPositioned(true);
      focusCaretAtEndOnce();
    } catch (_) {}
  };

  // Use a stable ref to avoid React calling function refs on every render
  // Initial content is set via effects to avoid resetting caret on rerenders

  useEffect(() => {
    positionEditor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [element.position.x, element.position.y, element.size.width, element.size.height, element.rotation, containerSize.width, containerSize.height, baseScale, zoom]);

  // Reset auto-focus state when editing a different element
  useEffect(() => {
    hasAutoFocusedRef.current = false;
    setIsPositioned(false);
    // Ensure the editor shows the latest content when switching elements
    if (editorRef.current) {
      editorRef.current.textContent = initialText;
    }
  }, [element.id]);

  const syncSizeBackToCanvas = (nextScrollHeight: number) => {
    const scale = baseScale * zoom;
    const innerPadding = 8;
    const contentCanvasHeight = Math.ceil(nextScrollHeight / scale);
    const canvasHeight = Math.max(50, contentCanvasHeight + innerPadding * 2);
    if (Math.abs(canvasHeight - element.size.height) > 1) {
      onUpdate({ size: { width: element.size.width, height: canvasHeight } });
    }
  };

  const handleInput = () => {
    // After browser applies the change, read and sync
    schedule(() => {
      const el = editorRef.current;
      if (!el) return;
      const newText = el.innerText;
      onUpdate({ content: newText });
      if (!newText || newText.trim().length === 0) {
        el.setAttribute('data-placeholder', 'Click to edit');
      } else {
        el.removeAttribute('data-placeholder');
      }
      el.style.height = 'auto';
      const nextHeight = el.scrollHeight;
      el.style.height = `${nextHeight}px`;
      syncSizeBackToCanvas(nextHeight);
    });
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const t = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, t);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // Ensure backspace/delete are handled by the editor and not by global shortcuts
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.stopPropagation();
    }
    // If Home/End keys are used, don't fight caret placement
    if (e.key === 'Home' || e.key === 'End' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      // Do not auto-move caret on navigation keys
      hasAutoFocusedRef.current = true;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onSave(editorRef.current?.innerText || '');
      return;
    }
    if (e.ctrlKey || e.metaKey) {
      if (e.key === '=' || e.key === '+') {
        e.preventDefault();
        const next = Math.min(256, (element.style.fontSize || 14) + 1);
        onUpdate({ style: { ...element.style, fontSize: next } });
        schedule(positionEditor);
        return;
      }
      if (e.key === '-') {
        e.preventDefault();
        const next = Math.max(8, (element.style.fontSize || 14) - 1);
        onUpdate({ style: { ...element.style, fontSize: next } });
        schedule(positionEditor);
        return;
      }
    }
  };

  useEffect(() => {
    return () => {
      if (pendingFrame.current != null) cancelAnimationFrame(pendingFrame.current);
      // Clear overlay ref on unmount so outside-click logic doesn't think it's still present
      try {
        if (onEditorElementChange) onEditorElementChange(null);
      } catch (_) {}
    };
  }, []);

  // Prevent Konva stage from stealing pointer events while editing
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const handleMouseDown = (e: MouseEvent) => {
      // Capture phase to ensure stage/outside listeners don't run first
      e.stopPropagation();
    };
    el.addEventListener('mousedown', handleMouseDown, true);
    return () => {
      el.removeEventListener('mousedown', handleMouseDown, true);
    };
  }, [editorRef.current]);

  const editable = (
    <div
      ref={node => {
        if (!node) return;
        if (editorRef.current === node) return;
        editorRef.current = node;
        if (onEditorElementChange) onEditorElementChange(node);
        // Set initial content once per mount
        editorRef.current.textContent = initialText;
        if (!initialText || initialText.trim().length === 0) {
          editorRef.current.setAttribute('data-placeholder', 'Click to edit');
        } else {
          editorRef.current.removeAttribute('data-placeholder');
        }
        positionEditor();
      }}
      contentEditable
      suppressContentEditableWarning
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      className={cn(
        'fixed z-[10000] outline-none',
        'bg-transparent text-black',
        'cursor-text'
      )}
      style={{
        fontFamily: element.style.fontFamily || 'Arial, sans-serif',
        fontSize: `${(element.style.fontSize || 14) * viewScale}px`,
        fontWeight: normalizedWeight,
        color: element.style.color || '#000000',
        textAlign: (element.style.textAlign as 'left' | 'center' | 'right' | 'justify') || 'left',
        lineHeight: element.style.lineHeight || 1.2,
        fontStyle: element.style.fontStyle || 'normal',
        textDecoration: element.style.textDecoration || 'none',
        transformOrigin: 'top left',
        position: 'fixed',
        zIndex: 10000,
        pointerEvents: 'auto',
        userSelect: 'text',
        whiteSpace: 'pre-wrap',
        overflowWrap: 'break-word',
        wordBreak: 'break-word',
        boxShadow: 'none',
        border: 'none',
        outline: 'none',
        padding: '0px',
        boxSizing: 'content-box',
        background: 'transparent',
      }}
      draggable={false}
      spellCheck={false}
      aria-multiline={true}
      role="textbox"
      // Simple placeholder styling via attribute
      // You can style via global CSS: [data-placeholder]:empty:before { content: attr(data-placeholder); color: #9ca3af; }
    />
  );

  if (!isPositioned) return createPortal(editable, document.body);
  return createPortal(editable, document.body);
}

