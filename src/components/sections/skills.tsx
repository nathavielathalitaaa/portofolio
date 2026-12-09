"use client";

import { useEffect, type CSSProperties } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";
import { usePortfolio } from "@/contexts/portfolio-context";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { safeHexColor, safeMediaUrl } from "@/lib/sanitize";
import { useSceneStatus } from "@/lib/scene-health";
import { cn } from "@/lib/utils";
import SectionWrapper from "../ui/section-wrapper";
import { SectionHeader } from "./section-header";

/**
 * Skills are visible HTML until the keyboard scene is ready, and remain
 * available to assistive technology while the 3D keyboard is displayed.
 * Reduced motion, unavailable WebGL and scene failures keep the grid visible.
 */
const SkillsSection = () => {
  const { skills } = usePortfolio();
  const t = useTranslations("Skills");
  const { disable3D, ready } = usePerfProfile();
  const sceneStatus = useSceneStatus();
  const showGrid = !ready || disable3D || sceneStatus !== "ready";

  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [showGrid]);

  return (
    <SectionWrapper
      id="skills"
      className={
        showGrid
          ? "flex w-full min-h-screen flex-col justify-center py-24"
          : "w-full h-screen md:h-[150dvh] pointer-events-none"
      }
    >
      <div className={showGrid ? "mb-12" : "top-[70px] sticky mb-96"}>
        <SectionHeader
          id="skills"
          title={t("title")}
          desc={showGrid ? t("hint") : t("subtitle")}
          className="static mb-2"
        />
        <p className="mx-auto max-w-2xl px-4 text-center text-xs sm:text-sm text-muted-foreground/80">
          {t("trainingFoundation")}
        </p>
      </div>
      <ul
        className={
          showGrid
            ? "mx-auto grid w-full max-w-5xl grid-cols-2 gap-3 px-4 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5"
            : "sr-only"
        }
      >
        {skills.map((skill) => {
          const skillColor = safeHexColor(skill.color);
          const skillIcon = safeMediaUrl(skill.icon);
          return (
          <li
            key={skill.id}
            style={{ "--skill": skillColor } as CSSProperties}
            className={cn(
              "pointer-events-auto",
              "group relative flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl p-5",
              "border border-border/60 bg-secondary/20 backdrop-blur-sm",
              "transition-[transform,border-color,background-color,box-shadow] duration-300",
              "hover:-translate-y-1 hover:border-[var(--skill)] hover:bg-secondary/40",
              "hover:shadow-[0_10px_40px_-12px_var(--skill)]"
            )}
          >
            <span
              aria-hidden
              style={{ background: "var(--skill)" }}
              className="pointer-events-none absolute -top-6 h-16 w-16 rounded-full opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-70"
            />
            {skillIcon && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={skillIcon}
                alt={skill.label}
                width={44}
                height={44}
                loading="lazy"
                className={cn(
                  "relative size-9 object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-110 md:size-11",
                  skillIcon.startsWith("/assets/keyboard/logos/") && "invert dark:invert-0"
                )}
              />
            )}
            <span className="relative text-center text-xs font-medium text-foreground/80 transition-colors group-hover:text-foreground md:text-sm">
              {skill.label}
            </span>
          </li>
          );
        })}
      </ul>
    </SectionWrapper>
  );
};

export default SkillsSection;
