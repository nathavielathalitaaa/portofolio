"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Play, X } from "lucide-react";
import { safeMediaUrl } from "@/lib/sanitize";
import type { Semester2DtpGalleryItem } from "@/types/portfolio";

interface DtpGalleryProps {
  items: Semester2DtpGalleryItem[];
  title?: string;
}

export function DtpGallery({ items, title }: DtpGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const closeLightbox = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev - 1 + items.length) % items.length;
    });
  }, [items.length]);

  const showNext = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev + 1) % items.length;
    });
  }, [items.length]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, closeLightbox, showPrev, showNext]);

  if (!items || items.length === 0) {
    return null;
  }

  const activeItem =
    selectedIndex !== null && items[selectedIndex] ? items[selectedIndex] : null;

  return (
    <div className="space-y-4">
      {title ? (
        <h3 className="font-display text-lg sm:text-xl font-semibold text-foreground">
          {title}
        </h3>
      ) : null}

      <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
        {items.map((item, idx) => {
          const mediaSrc = safeMediaUrl(item.src);
          return (
            <button
              key={`${item.src}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-border bg-card/70 text-left backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <div
                className="relative w-full overflow-hidden bg-secondary/40"
                style={{
                  aspectRatio: item.ratio ? String(item.ratio) : undefined,
                }}
              >
                {item.type === "video" ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        mediaSrc.startsWith("/assets/") &&
                        mediaSrc.endsWith(".mp4")
                          ? `/assets/posters/${mediaSrc.slice("/assets/".length, -4)}.webp`
                          : undefined
                      }
                      alt={item.label}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/35">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/60 text-white backdrop-blur-sm transition-transform group-hover:scale-110">
                        <Play className="h-5 w-5 fill-current pl-0.5" />
                      </span>
                    </div>
                  </>
                ) : (
                  <img
                    src={mediaSrc}
                    alt={item.label}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3.5 py-3 text-white">
                  <span className="text-xs font-semibold tracking-wide">
                    {item.label}
                  </span>
                  <Expand className="h-3.5 w-3.5 opacity-80 transition-opacity group-hover:opacity-100" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {activeItem && selectedIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.label}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-4 backdrop-blur-lg"
          onClick={closeLightbox}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="font-display text-sm font-semibold text-foreground">
                  {activeItem.label}
                </span>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-muted-foreground">
                  {selectedIndex + 1} / {items.length}
                </span>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close"
                className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center bg-black/90 p-2 sm:p-4">
              {activeItem.type === "video" ? (
                <video
                  key={activeItem.src}
                  src={safeMediaUrl(activeItem.src)}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[72vh] w-auto max-w-full rounded-lg"
                />
              ) : (
                <img
                  src={safeMediaUrl(activeItem.src)}
                  alt={activeItem.label}
                  className="max-h-[72vh] w-auto max-w-full rounded-lg object-contain"
                />
              )}

              {items.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous"
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/60 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/60 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
