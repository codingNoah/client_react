import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTheme } from '@/components/theme-provider';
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
  const theme = useTheme();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(element.content || ''); // Use element content to preserve text
  const [isPositioned, setIsPositioned] = useState(false);

  // Simple positioning function
  const positionTextarea = () => {
    if (!textareaRef.current || !stageRef.current) {
      console.log('TextEditor: Cannot position - missing refs');
      return;
    }

    try {
      console.log('TextEditor: Positioning textarea for element:', element.id);
      console.log('TextEditor: Element properties:', {
        position: element.position,
        size: element.size,
        rotation: element.rotation
      });

      const stage = stageRef.current;
      const stageRect = stage.container().getBoundingClientRect();
      
      console.log('TextEditor: Stage rect:', stageRect);
      console.log('TextEditor: Container size:', containerSize);
      console.log('TextEditor: Slide dimensions:', { slideWidth, slideHeight });
      console.log('TextEditor: Base scale and zoom:', { baseScale, zoom });

      // Calculate the group's position and scale
      const groupX = (containerSize.width - slideWidth * baseScale * zoom) / 2;
      const groupY = (containerSize.height - slideHeight * baseScale * zoom) / 2;
      const groupScaleX = baseScale * zoom;
      const groupScaleY = baseScale * zoom;
      
      console.log('TextEditor: Group position and scale:', { groupX, groupY, groupScaleX, groupScaleY });
      
      // For rotated elements, we need to calculate the position differently
      // The element's position is its top-left corner in slide coordinates
      // We need to convert this to screen coordinates considering rotation
      
      // Convert element position to screen coordinates
      const screenX = stageRect.left + groupX + (element.position.x * groupScaleX);
      const screenY = stageRect.top + groupY + (element.position.y * groupScaleY);
      
      // Calculate dimensions
      const width = element.size.width * groupScaleX;
      const height = element.size.height * groupScaleY;
      
      console.log('TextEditor: Screen position:', { screenX, screenY, width, height });
      
      // Apply position
      textareaRef.current.style.left = `${screenX}px`;
      textareaRef.current.style.top = `${screenY}px`;
      textareaRef.current.style.width = `${width}px`;
      textareaRef.current.style.height = `${height}px`;
      
      // Apply rotation to the textarea to match the element's rotation
      textareaRef.current.style.transform = `rotate(${element.rotation}deg)`;
      textareaRef.current.style.transformOrigin = 'top left'; // Use top-left to match element positioning
      
      // Make visible
      textareaRef.current.style.display = 'block';
      textareaRef.current.style.visibility = 'visible';
      textareaRef.current.style.opacity = '1';
      
      console.log('TextEditor: Styles applied, setting isPositioned to true');
      setIsPositioned(true);
      console.log('TextEditor: Successfully positioned');
      
      // Focus immediately after positioning
      if (textareaRef.current) {
        textareaRef.current.focus();
        // Place cursor at the end of text instead of selecting all text
        const length = textareaRef.current.value.length;
        textareaRef.current.setSelectionRange(length, length);
      }
      
    } catch (error) {
      console.error('TextEditor: Positioning error:', error);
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

  // Remove the retry mechanism - we don't need it
  // setTimeout(() => {
  //   if (!isPositioned) {
  //     console.log('TextEditor: Retrying positioning');
  //     positionTextarea();
  //   }
  // }, 100);

  // Handle keyboard events
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      // Don't prevent default - let it add a new line
      // Don't save - keep editing mode active
      console.log('TextEditor: Enter key pressed, adding new line');
      return;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  // Add click outside detection
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      if (textareaRef.current && !textareaRef.current.contains(e.target as Node)) {
        console.log('TextEditor: Click detected outside textarea, saving and exiting edit mode');
        onSave(text);
      }
    };

    // Add click listener to document
    document.addEventListener('click', handleDocumentClick);

    return () => {
      document.removeEventListener('click', handleDocumentClick);
    };
  }, [text, onSave]);

  // Handle blur - save content only when clicking outside the resizer
  const handleBlur = () => {
    setTimeout(() => {
      if (document.activeElement !== textareaRef.current) {
        console.log('TextEditor: Blur detected, saving content and exiting edit mode');
        onSave(text);
      }
    }, 100);
  };

  // Helper function to check if click is inside the resizer
  const isClickInsideResizer = () => {
    // For now, we'll use a simpler approach
    // The blur event will handle most cases
    return false;
  };

  // Helper function to get resizer bounds
  const getResizerBounds = () => {
    if (!textareaRef.current) return { left: 0, right: 0, top: 0, bottom: 0 };
    
    const rect = textareaRef.current.getBoundingClientRect();
    return {
      left: rect.left,
      right: rect.right,
      top: rect.top,
      bottom: rect.bottom
    };
  };

  // Handle text changes
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setText(newText);
    
    // Update element content in real-time
    onUpdate({
      content: newText,
    });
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
          fontWeight: element.style.fontWeight === '700' ? 'bold' : 'normal',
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
        fontWeight: element.style.fontWeight === '700' ? 'bold' : 'normal',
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

