import React, { useEffect, useRef, useState } from 'react';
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
}: TextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(element.content || ''); // Use element content to preserve text
  const [isPositioned, setIsPositioned] = useState(false);

  // Simple positioning function
  const positionTextarea = () => {
    if (!textareaRef.current || !stageRef.current) {
      return;
    }

    try {
    const stage = stageRef.current;
    const stageRect = stage.container().getBoundingClientRect();

      // Calculate the group's position and scale
      const groupX = (containerSize.width - slideWidth * baseScale * zoom) / 2;
      const groupY = (containerSize.height - slideHeight * baseScale * zoom) / 2;
      const groupScaleX = baseScale * zoom;
      const groupScaleY = baseScale * zoom;

      // For rotated elements, we need to calculate the position differently
      // The element's position is its top-left corner in slide coordinates
      // We need to convert this to screen coordinates considering rotation
      
      // Convert element position to screen coordinates
      const screenX = stageRect.left + groupX + (element.position.x * groupScaleX);
      const screenY = stageRect.top + groupY + (element.position.y * groupScaleY);
      
      // Calculate dimensions
      const width = element.size.width * groupScaleX;
      let height = element.size.height * groupScaleY;

      // Apply position
      textareaRef.current.style.left = `${screenX}px`;
      textareaRef.current.style.top = `${screenY}px`;
      textareaRef.current.style.width = `${width}px`;
      // Auto-fit height to content; grow only
      textareaRef.current.style.height = 'auto';
      const contentHeight = textareaRef.current.scrollHeight;
      const finalHeight = Math.max(height, contentHeight);
      textareaRef.current.style.height = `${finalHeight}px`;
      
      // Apply rotation to the textarea to match the element's rotation
      textareaRef.current.style.transform = `rotate(${element.rotation}deg)`;
      textareaRef.current.style.transformOrigin = 'top left'; // Use top-left to match element positioning
      
      // Make visible
      textareaRef.current.style.display = 'block';
      textareaRef.current.style.visibility = 'visible';
      textareaRef.current.style.opacity = '1';
      textareaRef.current.scrollTop = 0;
      textareaRef.current.scrollLeft = 0;
      
    setIsPositioned(true);
      
      // Focus immediately after positioning
      if (textareaRef.current) {
        textareaRef.current.focus();
        // Place cursor at the end of text instead of selecting all text
        const length = textareaRef.current.value.length;
        textareaRef.current.setSelectionRange(length, length);
      }
      
    } catch (error) {
      // Don't set isPositioned to true on error - let it retry
    }
  };

  // Handle ref assignment
  const handleRef = (element: HTMLTextAreaElement | null) => {
    if (element) {
      textareaRef.current = element;
      console.log('TextEditor: Textarea ref assigned');
      
      // Position immediately without delay
      positionTextarea();
    }
  };

  // Reposition on element/viewport changes and as content grows
  useEffect(() => {
    positionTextarea();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [element.position.x, element.position.y, element.size.width, element.size.height, element.rotation, containerSize.width, containerSize.height, baseScale, zoom, text]);

  // Handle keyboard events
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  // Save on click outside
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      if (textareaRef.current && !textareaRef.current.contains(e.target as Node)) {
        onSave(text);
      }
    };
    document.addEventListener('mousedown', handleDocumentClick);
    return () => document.removeEventListener('mousedown', handleDocumentClick);
  }, [text, onSave]);

  // Handle blur - save content only when clicking outside the resizer
  const handleBlur = () => {
    setTimeout(() => {
      if (document.activeElement !== textareaRef.current) {
        onSave(text);
      }
    }, 60);
  };

  // removed unused helpers

  // Handle text changes
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setText(newText);
    // Auto-grow textarea height to fit content
    const area = e.target;
    area.style.height = 'auto';
    const nextContentHeight = area.scrollHeight;
    area.style.height = `${nextContentHeight}px`;
    area.scrollTop = 0;
    area.scrollLeft = 0;

    // Update element content in real-time
    onUpdate({
      content: newText,
    });

    // Propagate new height back to canvas so transformer expands
    if (stageRef.current) {
      const groupScaleY = baseScale * zoom;
      const canvasHeight = Math.max(50, Math.ceil(nextContentHeight / groupScaleY));
      if (Math.abs(canvasHeight - element.size.height) > 1) {
        onUpdate({
          size: {
            width: element.size.width,
            height: canvasHeight,
          },
        });
      }
    }
  };

  // Show loading state while positioning
  if (!isPositioned) {
    // Don't show any debug overlay - just render the textarea immediately
    // This ensures the user sees the text field right away
    return createPortal(
      <textarea
        ref={handleRef}
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className={cn(
          "fixed z-[9999] p-2 outline-none",
          "bg-transparent text-black",
          "font-sans leading-relaxed",
          "cursor-text resize-none"
        )}
        style={{
          fontFamily: element.style.fontFamily || 'Arial, sans-serif',
          fontSize: `${element.style.fontSize || 14}px`,
          fontWeight: element.style.fontWeight || 'normal',
          color: element.style.color || '#000000',
          textAlign: (element.style.textAlign as 'left' | 'center' | 'right' | 'justify') || 'left',
          lineHeight: element.style.lineHeight || 1.2,
          fontStyle: element.style.fontStyle || 'normal',
          textDecoration: element.style.textDecoration || 'none',
          transformOrigin: 'top left', // Use top-left to match element positioning
          position: 'fixed',
          zIndex: 9999,
          pointerEvents: 'auto',
          userSelect: 'text',
          resize: 'none',
          overflow: 'hidden',
          whiteSpace: 'pre-wrap',
          overflowWrap: 'break-word',
          // Remove all shadows and borders
          boxShadow: 'none',
          border: 'none',
          outline: 'none',
          // Apply rotation to match the element
          transform: `rotate(${element.rotation}deg)`,
        }}
        placeholder=""
        autoFocus={true}
        tabIndex={0}
      />,
      document.body
    );
  }

  // Render the actual textarea
  return createPortal(
    <textarea
      ref={handleRef}
      value={text}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      className={cn(
        "fixed z-[9999] p-2 outline-none",
        "bg-transparent text-black",
        "font-sans leading-relaxed",
        "cursor-text resize-none"
      )}
      style={{
        fontFamily: element.style.fontFamily || 'Arial, sans-serif',
        fontSize: `${element.style.fontSize || 14}px`,
        fontWeight: element.style.fontWeight || 'normal',
        color: element.style.color || '#000000',
        textAlign: (element.style.textAlign as 'left' | 'center' | 'right' | 'justify') || 'left',
        lineHeight: element.style.lineHeight || 1.2,
        fontStyle: element.style.fontStyle || 'normal',
        textDecoration: element.style.textDecoration || 'none',
        transformOrigin: 'top left', // Use top-left to match element positioning
        position: 'fixed',
        zIndex: 9999,
        pointerEvents: 'auto',
        userSelect: 'text',
        resize: 'none',
        overflow: 'hidden',
        whiteSpace: 'pre-wrap',
        overflowWrap: 'break-word',
        // Remove all shadows and borders
        boxShadow: 'none',
        border: 'none',
        outline: 'none',
      }}
      placeholder=""
      autoFocus={false}
      tabIndex={0}
    />,
    document.body
  );
}

