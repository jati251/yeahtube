"use client";

import React, { useState, useCallback, useEffect } from "react";
import NextImage from "next/image";
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { PhotoGalleryProps } from "@/types";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  useBodyScrollLock(lightboxOpen);

  const safeIndex = photos.length > 0 ? Math.min(currentIndex, photos.length - 1) : 0;
  const currentPhoto = photos[safeIndex];

  const openLightbox = useCallback((index: number) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
    setZoom(1);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    setZoom(1);
  }, []);

  const goPrevious = useCallback(() => {
    if (photos.length <= 1) return;
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
    setZoom(1);
  }, [photos.length]);

  const goNext = useCallback(() => {
    if (photos.length <= 1) return;
    setCurrentIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
    setZoom(1);
  }, [photos.length]);

  const zoomIn = useCallback(() => {
    setZoom((prev) => Math.min(prev + 0.5, 4));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((prev) => Math.max(prev - 0.5, 0.5));
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
          closeLightbox();
          break;
        case "ArrowLeft":
          goPrevious();
          break;
        case "ArrowRight":
          goNext();
          break;
        case "+":
        case "=":
          zoomIn();
          break;
        case "-":
          zoomOut();
          break;
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [lightboxOpen, closeLightbox, goPrevious, goNext, zoomIn, zoomOut]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
    setTouchEnd(null);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.touches[0].clientX);
  };
  const handleTouchEnd = () => {
    if (touchStart !== null && touchEnd !== null && zoom === 1) {
      const diff = touchStart - touchEnd;
      if (Math.abs(diff) > 50) {
        if (diff > 0) goNext();
        else goPrevious();
      }
    }
    setTouchStart(null);
    setTouchEnd(null);
  };

  if (photos.length === 0) {
    return null;
  }

  return (
    <>
      {photos.length === 1 ? (
        <button
          type="button"
          onClick={() => openLightbox(0)}
          aria-label={`View ${photos[0].filename} full screen`}
          className="relative block aspect-video w-full overflow-hidden rounded-xl border border-line bg-[#080d17] cursor-zoom-in"
        >
          <NextImage
            src={photos[0].imageUrl}
            alt={photos[0].filename}
            fill
            className="object-contain transition-opacity duration-300"
            sizes="(max-width: 1024px) 100vw, 900px"
            priority
          />
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo, index) => (
            <button
              type="button"
              key={photo.id}
              aria-label={`View photo ${index + 1} of ${photos.length}`}
              className="group relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-xl border border-line bg-surface"
              onClick={() => openLightbox(index)}
            >
              <NextImage
                src={photo.thumbnailUrl || photo.imageUrl}
                alt={photo.filename}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox (works for both single and multiple photos) */}
      {lightboxOpen && currentPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-sm overscroll-contain"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute right-4 top-[max(1rem,env(safe-area-inset-top,0px))] z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 backdrop-blur-md transition-colors"
            aria-label="Close photo viewer"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Counter */}
          {photos.length > 1 && (
            <div className="absolute left-4 top-[max(1.25rem,env(safe-area-inset-top,0px))] z-20 rounded-full bg-white/10 px-3 py-1 text-xs font-medium tabular-nums text-white backdrop-blur-md">
              {safeIndex + 1} / {photos.length}
            </div>
          )}

          {/* Navigation arrows */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrevious}
                className="absolute left-3 sm:left-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 backdrop-blur-md transition-colors"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="absolute right-3 sm:right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 backdrop-blur-md transition-colors"
                aria-label="Next photo"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          {/* Image */}
          <div
            className="relative flex h-[80dvh] w-[90dvw] items-center justify-center pointer-events-none"
          >
            <NextImage
              src={currentPhoto.imageUrl}
              alt={currentPhoto.filename}
              fill
              sizes="90vw"
              style={{ transform: `scale(${zoom})`, transition: "transform 0.2s ease-out" }}
              className="object-contain select-none pointer-events-auto"
              draggable={false}
              priority
            />
          </div>

          {/* Zoom controls */}
          <div className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={zoomOut}
              disabled={zoom <= 0.5}
              aria-label="Zoom out"
              className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15 disabled:opacity-40 transition-colors"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="min-w-[3rem] text-center text-xs font-medium tabular-nums text-white">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={zoomIn}
              disabled={zoom >= 4}
              aria-label="Zoom in"
              className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15 disabled:opacity-40 transition-colors"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
