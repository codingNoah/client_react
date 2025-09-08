import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Slide, SlideElement, ImageElement } from '../types/slideTypes';

interface SlidePreviewModalProps {
  slides: Slide[];
  initialSlideIndex: number;
  isOpen: boolean;
  onClose: () => void;
}

export function SlidePreviewModal({
  slides,
  initialSlideIndex,
  isOpen,
  onClose,
}: SlidePreviewModalProps) {
  const [currentIndex, setCurrentIndex] = useState(initialSlideIndex);

  useEffect(() => {
    setCurrentIndex(initialSlideIndex);
  }, [initialSlideIndex]);

  const currentSlide = slides[currentIndex];

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : slides.length - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev < slides.length - 1 ? prev + 1 : 0));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'ArrowLeft':
          goToPrevious();
          break;
        case 'ArrowRight':
          goToNext();
          break;
        case 'Escape':
          onClose();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!currentSlide) return null;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-gray-100 dark:bg-gray-900">
      <div className="relative">
        <FullSlidePreview 
          slide={currentSlide} 
          currentIndex={currentIndex} 
          totalSlides={slides.length}
          onClose={onClose}
        />

        {slides.length > 1 && (
          <>
            <Button
              variant="secondary"
              size="sm"
              className="absolute -left-16 top-1/2 -translate-y-1/2 shadow-lg"
              onClick={goToPrevious}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <Button
              variant="secondary"
              size="sm"
              className="absolute -right-16 top-1/2 -translate-y-1/2 shadow-lg"
              onClick={goToNext}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex justify-center gap-2 p-4 bg-white/90 backdrop-blur-sm rounded-lg">
          {slides.map((_, index) => (
            <button
              key={index}
              className={cn(
                "w-3 h-3 rounded-full transition-colors",
                index === currentIndex
                  ? "bg-blue-600"
                  : "bg-gray-300 hover:bg-gray-400"
              )}
              onClick={() => setCurrentIndex(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FullSlidePreview({ 
  slide, 
  currentIndex, 
  totalSlides, 
  onClose 
}: { 
  slide: Slide;
  currentIndex: number;
  totalSlides: number;
  onClose: () => void;
}) {
  const maxWidth = window.innerWidth;
  const maxHeight = window.innerHeight - 60; // Account for header

  const scaleX = maxWidth / slide.size.width;
  const scaleY = maxHeight / slide.size.height;
  const scale = Math.min(scaleX, scaleY);

  const previewWidth = window.innerWidth;
  const previewHeight = window.innerHeight;

  return (
    <div
      className="relative bg-white overflow-hidden"
      style={{
        width: previewWidth,
        height: previewHeight,
      }}
    >
      <div className="absolute top-0 left-0 right-0 z-10 p-4 bg-white/90 backdrop-blur-sm border-b flex items-center justify-between">
        <span className="text-lg font-semibold">
          Slide Preview - {currentIndex + 1} of {totalSlides}
        </span>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div
        className="relative origin-top-left"
        style={{
          width: slide.size.width,
          height: slide.size.height,
          transform: `scale(${scale})`,
          backgroundColor: slide.background.type === 'color' ? slide.background.value : '#ffffff',
          marginTop: '60px'
        }}
      >
        {slide.elements.map((element) => (
          <PreviewElement key={element.id} element={element} />
        ))}
      </div>
    </div>
  );
}

function PreviewElement({ element }: { element: SlideElement }) {
  const elementStyle = {
    position: 'absolute' as const,
    left: `${element.position.x}px`,
    top: `${element.position.y}px`,
    width: `${element.size.width}px`,
    height: `${element.size.height}px`,
    transform: `rotate(${element.rotation}deg)`,
    transformOrigin: 'center center',
  };

  switch (element.type) {
    case 'text':
      return (
        <div
          style={{
            ...elementStyle,
            fontSize: `${element.style?.fontSize || 16}px`,
            fontFamily: element.style?.fontFamily || 'Arial',
            fontWeight: element.style?.fontWeight || 'normal',
            fontStyle: element.style?.fontStyle || 'normal',
            color: element.style?.color || '#000000',
            textAlign: element.style?.textAlign || 'left',
            textDecoration: element.style?.textDecoration || 'none',
            lineHeight: element.style?.lineHeight || 1.2,
            padding: '8px',
            display: 'flex',
            alignItems: 'flex-start',
            overflow: 'hidden',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {element.content}
        </div>
      );

    case 'image':
      const imageElement = element as ImageElement;
      return (
        <div style={elementStyle} className="overflow-hidden rounded">
          {imageElement.src ? (
            <img
              src={imageElement.src}
              alt={imageElement.alt || 'Image'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100">
              <span className="text-4xl">📷</span>
            </div>
          )}
        </div>
      );

    case 'shape':
      return (
        <div
          style={elementStyle}
          className="bg-blue-100 border border-blue-200 rounded"
        />
      );

    default:
      return null;
  }
}