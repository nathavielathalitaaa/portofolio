"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { usePortfolio } from "@/contexts/portfolio-context";
import { safeMediaUrl } from "@/lib/sanitize";
import { cn } from "@/lib/utils";
import type { ExperienceLocalized, SkillLocalized } from "@/types/portfolio";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SectionWrapper from "../ui/section-wrapper";
import { usePreloader } from "../preloader";
import { SectionHeader } from "./section-header";

const NeuralNetwork3D = dynamic(
  () => import("@/components/three/neural-network-3d"),
  { ssr: false }
);

const ExperienceSection = () => {
  const { experiences, skills } = usePortfolio();
  const t = useTranslations("Experience");

  const skillMap = useMemo(() => {
    const map = new Map<string, SkillLocalized>();
    for (const skill of skills) {
      map.set(skill.slug.toLowerCase(), skill);
    }
    return map;
  }, [skills]);

  return (
    <SectionWrapper
      id="experience"
      className="relative overflow-hidden flex flex-col items-center justify-center min-h-[120vh] py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-65 dark:opacity-80"
      >
        <NeuralNetwork3D className="h-full w-full" />
      </div>
      <div className="relative z-10 w-full max-w-4xl px-4 md:px-8 mx-auto">
        <SectionHeader
          id="experience"
          title={t("title")}
          desc={t("subtitle")}
          className="mb-12 md:mb-20 mt-0"
        />

        <div className="flex flex-col gap-8 md:gap-12 relative">
          <div className="absolute left-8 md:left-1/2 top-4 bottom-4 w-px bg-border hidden md:block -translate-x-1/2" />

          {experiences.map((exp, index) => (
            <div key={exp.id} className="relative">
              <ExperienceCard
                experience={exp}
                index={index}
                skillMap={skillMap}
                presentLabel={t("present")}
              />
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
};

const ExperienceCard = ({
  experience,
  index,
  skillMap,
  presentLabel,
}: {
  experience: ExperienceLocalized;
  index: number;
  skillMap: Map<string, SkillLocalized>;
  presentLabel: string;
}) => {
  const { isLoading } = usePreloader();

  return (
    <motion.div
      key={isLoading ? "static" : "reveal"}
      initial={isLoading ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.1,
        ease: "easeOut",
      }}
      viewport={{ once: true, margin: "-50px" }}
    >
      <Card
        className={cn(
          "group bg-card text-card-foreground border-border",
          "hover:border-primary/20 transition-colors duration-300",
          "shadow-sm hover:shadow-md"
        )}
      >
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="text-xl font-bold tracking-tight">
                {experience.title}
              </CardTitle>
              <div className="text-base font-medium text-muted-foreground">
                {experience.company}
              </div>
            </div>
            <ol className="relative flex flex-col gap-2.5 md:items-end">
              {experience.periods.length > 1 && (
                <span className="absolute left-[3.5px] md:left-auto md:right-[3.5px] top-2 bottom-2 w-px bg-border" />
              )}
              {experience.periods.map((p, i) => {
                const isPresent =
                  p.end.toLowerCase() === "present" ||
                  p.end.toLowerCase() === "sekarang";
                return (
                  <li
                    key={i}
                    className={cn(
                      "relative flex items-center gap-2.5 md:flex-row-reverse font-mono text-xs",
                      isPresent ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    <span className="relative flex size-2 shrink-0">
                      {isPresent && (
                        <span className="absolute inset-0 rounded-full bg-emerald-500/60 motion-safe:animate-ping" />
                      )}
                      <span
                        className={cn(
                          "relative size-2 rounded-full",
                          isPresent
                            ? "bg-emerald-500"
                            : "border border-muted-foreground/50 bg-card"
                        )}
                      />
                    </span>
                    {p.start} - {isPresent ? presentLabel : p.end}
                  </li>
                );
              })}
            </ol>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <ul className="list-disc list-outside ml-4 space-y-2 text-base text-muted-foreground leading-relaxed">
            {experience.description.map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2">
            {experience.skillSlugs.map((slug) => {
              const skill = skillMap.get(slug.toLowerCase());
              const iconSrc = safeMediaUrl(skill?.icon);
              return (
                <Badge
                  key={slug}
                  variant="outline"
                  className="gap-1.5 text-xs font-normal text-muted-foreground bg-secondary/30 border-transparent"
                >
                  {iconSrc && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={iconSrc}
                      alt=""
                      className="w-3.5 h-3.5 object-contain grayscale opacity-60 transition duration-300 group-hover:grayscale-0 group-hover:opacity-100"
                    />
                  )}
                  {skill?.label ?? slug}
                </Badge>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ExperienceSection;
