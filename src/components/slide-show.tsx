"use client";

import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

const spring = { type: "spring", stiffness: 320, damping: 30 } as const;

const SlideShow = ({ images }: { images: string[] }) => {
  const validImages = images.filter(Boolean);
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomedIndex, setZoomedIndex] = useState<number | null>(null);

  const prev = useCallback(() => {
    setActiveIndex((i) => (i - 1 + validImages.length) % validImages.length);
  }, [validImages.length]);

  const next = useCallback(() => {
    setActiveIndex((i) => (i + 1) % validImages.length);
  }, [validImages.length]);

  if (validImages.length === 0) return null;

  const currentImage = validImages[activeIndex] ?? validImages[0];
  const multiple = validImages.length > 1;

  return (
    <>
      <div className="relative w-full">
        <div className="relative overflow-hidden rounded-xl border border-border bg-secondary/20">
          <AnimatePresence mode="wait">
            <motion.button
              key={currentImage}
              type="button"
              onClick={() => setZoomedIndex(activeIndex)}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.4 }}
              transition={{ duration: 0.2 }}
              whileHover="hover"
              aria-label="Open screenshot"
              className="group/frame relative block w-full cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentImage}
                alt={`Project screenshot ${activeIndex + 1}`}
                className="block h-auto max-h-[460px] w-full object-contain mx-auto"
              />
              <motion.span
                variants={{
                  hover: { opacity: 1, y: 0, scale: 1 },
                }}
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={spring}
                className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-3 py-1.5 text-xs font-mono text-white/90 backdrop-blur-md"
              >
                <Maximize2 className="h-3.5 w-3.5" strokeWidth={2} />
                Expand
              </motion.span>
            </motion.button>
          </AnimatePresence>

          {multiple && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous screenshot"
                className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:bg-black/80"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next screenshot"
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:bg-black/80"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {multiple && (
          <div className="mt-3 flex items-center justify-center gap-2">
            {validImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex
                    ? "w-6 bg-primary"
                    : "w-2 bg-muted-foreground/40 hover:bg-muted-foreground/70"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <Dialog
        open={zoomedIndex !== null}
        onOpenChange={(open) => !open && setZoomedIndex(null)}
      >
        <DialogContent className="max-w-5xl p-2 sm:p-4">
          <DialogHeader className="sr-only">
            <DialogTitle>Screenshot preview</DialogTitle>
            <DialogDescription>Enlarged project screenshot</DialogDescription>
          </DialogHeader>
          {zoomedIndex !== null && validImages[zoomedIndex] && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={validImages[zoomedIndex]}
              alt={`Enlarged screenshot ${zoomedIndex + 1}`}
              className="max-h-[85vh] w-full rounded-lg object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SlideShow;
