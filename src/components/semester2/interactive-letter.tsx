"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, MailOpen, PhoneIncoming, Sparkles, X } from "lucide-react";
import { safeMediaUrl } from "@/lib/sanitize";

interface InteractiveLetterProps {
  message: string;
  parentPhotoPath?: string;
  incomingTitle: string;
  incomingFrom: string;
  openLabel: string;
  closeLabel: string;
  avatarSrc?: string;
}

export function InteractiveLetter({
  message,
  parentPhotoPath,
  incomingTitle,
  incomingFrom,
  openLabel,
  closeLabel,
  avatarSrc,
}: InteractiveLetterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const safeAvatarSrc = safeMediaUrl(avatarSrc);
  const safeParentPhoto = safeMediaUrl(parentPhotoPath);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card/75 p-6 sm:p-8 backdrop-blur-md shadow-lg">
        {/* Subtle cosmic glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-chart-1/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-chart-2/15 blur-3xl"
        />

        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="incoming-call"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28 }}
              className="relative z-10 flex flex-col items-center text-center py-4"
            >
              <div className="relative mb-6 flex items-center justify-center">
                <span className="absolute inline-flex h-24 w-24 animate-ping rounded-full bg-chart-1/25" />
                <span className="absolute inline-flex h-28 w-28 rounded-full border border-chart-1/30" />
                <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-chart-1/60 bg-secondary shadow-md">
                  {safeAvatarSrc ? (
                    <img
                      src={safeAvatarSrc}
                      alt={incomingFrom}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-primary">
                      <PhoneIncoming className="h-8 w-8" />
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3 py-1 text-xs font-medium text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-chart-1" />
                <span>{incomingTitle}</span>
              </div>

              <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-foreground">
                {incomingFrom}
              </h3>

              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
              >
                <MailOpen className="h-4 w-4" />
                <span>{openLabel}</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="opened-letter"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3 }}
              className="relative z-10"
            >
              <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-chart-5/15 text-chart-5">
                    <Heart className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {incomingTitle}
                    </p>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-foreground">
                      {incomingFrom}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={closeLabel}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{closeLabel}</span>
                </button>
              </div>

              <div className="mt-6 space-y-6">
                <blockquote className="rounded-2xl border border-border/80 bg-background/50 p-5 sm:p-6 text-base sm:text-lg leading-relaxed text-foreground/95">
                  &ldquo;{message}&rdquo;
                </blockquote>

                {safeParentPhoto ? (
                  <div className="overflow-hidden rounded-2xl border border-border bg-secondary/40">
                    <img
                      src={safeParentPhoto}
                      alt={incomingTitle}
                      className="max-h-[420px] w-full object-cover"
                    />
                  </div>
                ) : null}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
