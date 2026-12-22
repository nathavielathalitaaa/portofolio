"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useScroll } from "motion/react";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Thin scroll-linked Cobalt progress ruler at the bottom edge of the sticky sub-navbar.
 */
export function EditorialScrollRuler({ className }: { className?: string }) {
  const { reducedMotion } = usePerfProfile();
  const { scrollYProgress } = useScroll();

  if (reducedMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className={cn(
        "h-[2px] w-full origin-left bg-foreground print:hidden",
        className
      )}
    />
  );
}

/**
 * Tracks the currently active editorial section reliably across any section height.
 */
export function useActiveSection(sectionIds: string[]): string {
  const [activeId, setActiveId] = useState<string>(sectionIds[0] ?? "");

  useEffect(() => {
    if (typeof window === "undefined" || sectionIds.length === 0) return;

    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const elements = sectionIds
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null);

      if (elements.length === 0) return;

      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      // At very top -> first section; at very bottom -> last section
      if (scrollY <= 16) {
        setActiveId(elements[0].id);
        return;
      }
      if (scrollY + viewportHeight >= docHeight - 24) {
        setActiveId(elements[elements.length - 1].id);
        return;
      }

      const readingLine = viewportHeight * 0.35;
      let current = elements[0].id;
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= readingLine) {
          current = el.id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sectionIds]);

  return activeId;
}

export function EditorialSectionReveal({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { reducedMotion } = usePerfProfile();

  if (reducedMotion) {
    return (
      <section id={id} className={cn("scroll-mt-24", className)}>
        {children}
      </section>
    );
  }

  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 40, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.12, margin: "-30px" }}
      transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
      className={cn("scroll-mt-24", className)}
    >
      {children}
    </motion.section>
  );
}

export function EditorialTextReveal({
  delay = 0,
  className,
  children,
}: {
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const { reducedMotion } = usePerfProfile();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.25, margin: "-20px" }}
      transition={{ duration: 0.55, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function EditorialStaggerGroup({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { reducedMotion } = usePerfProfile();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.12, margin: "-20px" }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            delayChildren: 0.06,
            staggerChildren: 0.08,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function EditorialStaggerItem({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { reducedMotion } = usePerfProfile();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 28, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.52, ease: EDITORIAL_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function EditorialMediaFrame({
  className,
  enableParallax = false,
  children,
}: {
  className?: string;
  enableParallax?: boolean;
  children: React.ReactNode;
}) {
  const { reducedMotion } = usePerfProfile();
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      reducedMotion ||
      !enableParallax ||
      !containerRef.current ||
      !innerRef.current
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        innerRef.current,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [enableParallax, reducedMotion]);

  if (reducedMotion) {
    return (
      <div ref={containerRef} className={cn("overflow-hidden", className)}>
        <div ref={innerRef} className="h-full w-full">
          {children}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, clipPath: "inset(8% 0% 0% 0%)", scale: 1.04 }}
      whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
      viewport={{ once: false, amount: 0.18 }}
      transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
      className={cn("overflow-hidden", className)}
    >
      <div ref={innerRef} className="h-full w-full">
        {children}
      </div>
    </motion.div>
  );
}
