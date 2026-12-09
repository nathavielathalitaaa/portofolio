"use client";

import React, { useMemo, useState } from "react";
import { Award, ExternalLink } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { usePortfolio } from "@/contexts/portfolio-context";
import { formatExperiencePeriod } from "@/lib/i18n-utils";
import { safeHref, safeMediaUrl } from "@/lib/sanitize";
import { cn } from "@/lib/utils";
import type { ExperienceLocalized, SkillLocalized } from "@/types/portfolio";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import SectionWrapper from "../ui/section-wrapper";
import { usePreloader } from "../preloader";
import { SectionHeader } from "./section-header";

interface ActiveCredential {
  title: string;
  company: string;
  url: string;
  previewUrl: string | null;
}

function getCertificatePreviewUrl(url: string): string | null {
  const cleanUrl = url.split("?")[0].trim();
  const lower = cleanUrl.toLowerCase();

  if (
    lower.endsWith(".png") ||
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg") ||
    lower.endsWith(".webp")
  ) {
    return safeMediaUrl(cleanUrl) || null;
  }

  if (cleanUrl.startsWith("/assets/certificates/") && lower.endsWith(".pdf")) {
    const filenameWithoutExt = cleanUrl
      .slice("/assets/certificates/".length)
      .slice(0, -4);
    return `/assets/certificates/previews/${filenameWithoutExt}.png`;
  }

  return null;
}

const ExperienceSection = () => {
  const { experiences, skills } = usePortfolio();
  const t = useTranslations("Experience");
  const [activeCredential, setActiveCredential] =
    useState<ActiveCredential | null>(null);

  const skillMap = useMemo(() => {
    const map = new Map<string, SkillLocalized>();
    for (const skill of skills) {
      map.set(skill.slug.toLowerCase(), skill);
    }
    return map;
  }, [skills]);

  const isPdf = Boolean(
    activeCredential?.url.toLowerCase().split("?")[0].endsWith(".pdf")
  );

  return (
    <SectionWrapper
      id="experience"
      className="flex flex-col items-center justify-center min-h-[120vh] py-20"
    >
      <div className="w-full max-w-4xl px-4 md:px-8 mx-auto">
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
                viewCredentialLabel={t("viewCredential")}
                onOpenCredential={(url, previewUrl) =>
                  setActiveCredential({
                    title: exp.title,
                    company: exp.company,
                    url,
                    previewUrl,
                  })
                }
              />
            </div>
          ))}
        </div>
      </div>

      <Dialog
        open={activeCredential !== null}
        onOpenChange={(open) => !open && setActiveCredential(null)}
      >
        <DialogContent className="max-w-4xl z-[1200] bg-background/95 backdrop-blur-xl border-border">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">
              {activeCredential?.title ?? t("credentialModalTitle")}
            </DialogTitle>
            <DialogDescription>
              {activeCredential?.company ?? t("credentialModalTitle")}
            </DialogDescription>
          </DialogHeader>

          {activeCredential && (
            <div className="space-y-4">
              {activeCredential.previewUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={activeCredential.previewUrl}
                  alt={activeCredential.title}
                  className="max-h-[65vh] w-full rounded-lg object-contain mx-auto border border-border bg-white/5"
                />
              ) : isPdf ? (
                <iframe
                  src={safeHref(activeCredential.url)}
                  title={activeCredential.title}
                  className="w-full h-[65vh] rounded-lg border border-border bg-white"
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={safeMediaUrl(activeCredential.url)}
                  alt={activeCredential.title}
                  className="max-h-[65vh] w-full rounded-lg object-contain mx-auto border border-border"
                />
              )}

              <div className="flex justify-end">
                <a
                  href={safeHref(activeCredential.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="sm" className="gap-2">
                    <ExternalLink className="h-3.5 w-3.5" />
                    {t("openInNewTab")}
                  </Button>
                </a>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </SectionWrapper>
  );
};

const ExperienceCard = ({
  experience,
  index,
  skillMap,
  presentLabel,
  viewCredentialLabel,
  onOpenCredential,
}: {
  experience: ExperienceLocalized;
  index: number;
  skillMap: Map<string, SkillLocalized>;
  presentLabel: string;
  viewCredentialLabel: string;
  onOpenCredential: (url: string, previewUrl: string | null) => void;
}) => {
  const { isLoading } = usePreloader();
  const credentialHref = experience.credentialUrl
    ? safeHref(experience.credentialUrl)
    : "#";
  const hasCredential = credentialHref !== "#";
  const previewUrl = hasCredential
    ? getCertificatePreviewUrl(credentialHref)
    : null;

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
          "group bg-card/95 dark:bg-zinc-950/90 backdrop-blur-md text-card-foreground",
          "border border-border/90 border-l-4 border-l-primary",
          "hover:border-primary/40 transition-all duration-300",
          "shadow-md hover:shadow-lg"
        )}
      >
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-xs font-semibold text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                  {experience.title}
                </CardTitle>
              </div>
              <div className="text-sm sm:text-base font-semibold text-primary/90 dark:text-primary">
                {experience.company}
              </div>
            </div>
            <ol className="relative flex flex-wrap gap-2 md:flex-col md:items-end">
              {experience.periods.map((p, i) => {
                const isPresent =
                  p.end.toLowerCase() === "present" ||
                  p.end.toLowerCase() === "sekarang";
                return (
                  <li
                    key={i}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/70 px-3 py-1 font-mono text-xs font-medium text-foreground/90"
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
                            : "bg-muted-foreground/60"
                        )}
                      />
                    </span>
                    {formatExperiencePeriod(p, presentLabel)}
                  </li>
                );
              })}
            </ol>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <ul className="list-disc list-outside ml-4 space-y-2 text-sm sm:text-base text-foreground/85 leading-relaxed">
            {experience.description.map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap gap-2">
              {experience.skillSlugs.map((slug) => {
                const skill = skillMap.get(slug.toLowerCase());
                const iconSrc = safeMediaUrl(skill?.icon);
                return (
                  <Badge
                    key={slug}
                    variant="outline"
                    className="gap-1.5 text-xs font-medium text-foreground/90 bg-secondary/60 border-border/70"
                  >
                    {iconSrc && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={iconSrc}
                        alt=""
                        className={cn(
                          "w-3.5 h-3.5 object-contain opacity-90 transition duration-300 group-hover:scale-110 group-hover:opacity-100",
                          iconSrc.startsWith("/assets/keyboard/logos/") && "invert dark:invert-0"
                        )}
                      />
                    )}
                    {skill?.label ?? slug}
                  </Badge>
                );
              })}
            </div>

            {hasCredential && (
              <div className="flex items-center gap-2.5 shrink-0">
                {previewUrl && (
                  <button
                    type="button"
                    onClick={() => onOpenCredential(credentialHref, previewUrl)}
                    aria-label={viewCredentialLabel}
                    className="h-10 w-16 overflow-hidden rounded-md border border-border bg-white shadow-sm transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenCredential(credentialHref, previewUrl)}
                  className="h-8 gap-1.5 text-xs font-medium border-border bg-secondary/70 hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  <Award className="h-3.5 w-3.5" />
                  <span>{viewCredentialLabel} ↗</span>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ExperienceSection;
