"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { usePortfolio } from "@/contexts/portfolio-context";
import { safeHref, safeMediaUrl } from "@/lib/sanitize";
import type { ProjectLocalized, SkillLocalized } from "@/types/portfolio";
import { FloatingDock } from "../ui/floating-dock";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogTrigger,
} from "../ui/responsive-dialog";
import { ScrollArea } from "../ui/scroll-area";
import SectionWrapper from "../ui/section-wrapper";
import ScrollingPreview from "../scrolling-preview";
import SlideShow from "../slide-show";
import { SectionHeader } from "./section-header";

const DataCluster3D = dynamic(
  () => import("@/components/three/data-cluster-3d"),
  { ssr: false }
);

const ProjectsSection = () => {
  const { projects, skills } = usePortfolio();
  const t = useTranslations("Projects");

  const skillMap = useMemo(() => {
    const map = new Map<string, SkillLocalized>();
    for (const skill of skills) {
      map.set(skill.slug.toLowerCase(), skill);
    }
    return map;
  }, [skills]);

  return (
    <SectionWrapper
      id="projects"
      className="relative overflow-hidden max-w-7xl mx-auto md:min-h-[130vh] px-4 py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-60 dark:opacity-75"
      >
        <DataCluster3D className="h-full w-full" />
      </div>
      <div className="relative z-10">
        <SectionHeader id="projects" title={t("title")} desc={t("subtitle")} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} skillMap={skillMap} />
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
};

const ProjectCard = ({
  project,
  skillMap,
}: {
  project: ProjectLocalized;
  skillMap: Map<string, SkillLocalized>;
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const t = useTranslations("Projects");

  const toDockItems = (slugs: string[]) =>
    slugs.map((slug) => {
      const skill = skillMap.get(slug.toLowerCase());
      const label = skill?.label ?? slug;
      const iconSrc = safeMediaUrl(
        skill?.icon ?? `/assets/keyboard/logos/${slug.toLowerCase()}.svg`
      );
      return {
        title: label,
        icon: (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={iconSrc || "/assets/keyboard/logos/react.svg"}
            alt={label}
            className="h-full w-full object-contain"
          />
        ),
      };
    });

  const frontendItems = toDockItems(project.frontendSkills);
  const backendItems = toDockItems(project.backendSkills);
  const coverSrc = safeMediaUrl(project.coverImage) || "/assets/profile.png";
  const gallery =
    project.galleryImages.length > 0
      ? project.galleryImages.map((img) => safeMediaUrl(img)).filter(Boolean)
      : [coverSrc];

  return (
    <div className="flex items-center justify-center">
      <ResponsiveDialog>
        <ResponsiveDialogTrigger className="bg-transparent flex justify-center w-full">
          <div
            className="group relative w-full max-w-[400px] h-auto rounded-lg overflow-hidden ring-1 ring-border/60"
            style={{ aspectRatio: "3/2" }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocus={() => setIsHovered(true)}
            onBlur={() => setIsHovered(false)}
          >
            <ScrollingPreview
              src={coverSrc}
              alt={project.title}
              isHovered={isHovered}
            />
            <div className="absolute w-full h-24 bottom-0 left-0 bg-gradient-to-t from-background via-background/80 to-transparent pointer-events-none z-10">
              <div className="flex flex-col h-full items-start justify-end p-4">
                <div className="text-lg font-medium text-left [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]">
                  {project.title}
                </div>
                <div className="text-xs bg-primary text-primary-foreground rounded-lg w-fit px-2 py-0.5 mt-1">
                  {project.category}
                </div>
              </div>
            </div>
          </div>
        </ResponsiveDialogTrigger>

        <ResponsiveDialogContent className="md:max-w-4xl md:h-[85vh] md:!flex md:flex-col md:overflow-hidden md:p-0 md:gap-0">
          <div className="shrink-0 border-b border-border bg-background/80 backdrop-blur-sm px-6 sm:px-8 py-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <h4 className="font-display text-xl md:text-2xl font-bold text-foreground tracking-tight truncate">
                  {project.title}
                </h4>
                <span className="shrink-0 text-[11px] uppercase tracking-widest text-muted-foreground border border-border rounded-full px-3 py-0.5">
                  {project.category}
                </span>
              </div>
              <div className="shrink-0 flex items-center gap-4">
                {project.githubUrl && project.githubUrl !== "#" && (
                  <a
                    href={safeHref(project.githubUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2"
                  >
                    {t("sourceCode")}
                  </a>
                )}
                {project.liveUrl && project.liveUrl !== "#" && (
                  <a
                    href={safeHref(project.liveUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-2 bg-primary text-primary-foreground text-sm font-medium px-4 py-1.5 rounded-full hover:bg-primary/80 transition-colors"
                  >
                    {t("liveDemo")}
                    <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <ScrollArea className="flex-1" type="always" data-lenis-prevent>
            <div className="px-6 sm:px-8 py-8 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="flex flex-col md:flex-row gap-6 md:gap-10"
              >
                {frontendItems.length > 0 && (
                  <div className="flex flex-col items-center md:items-start gap-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-medium">
                      {t("frontend")}
                    </span>
                    <FloatingDock items={frontendItems} />
                  </div>
                )}
                {backendItems.length > 0 && (
                  <div className="flex flex-col items-center md:items-start gap-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-medium">
                      {t("backend")}
                    </span>
                    <FloatingDock items={backendItems} />
                  </div>
                )}
              </motion.div>

              <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border border-border/60 rounded-xl p-4 bg-secondary/20">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-muted-foreground">
                      {t("role")}
                    </span>
                    <p className="font-medium mt-0.5">{project.role}</p>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-muted-foreground">
                      {t("year")}
                    </span>
                    <p className="font-medium mt-0.5">{project.year}</p>
                  </div>
                </div>

                {project.subtitle && (
                  <p className="text-base font-medium text-foreground">
                    {project.subtitle}
                  </p>
                )}

                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {project.summary}
                </p>

                <SlideShow images={gallery} />

                {project.details.length > 0 && (
                  <div className="space-y-2">
                    <h5 className="font-display text-sm font-semibold uppercase tracking-wider text-foreground">
                      {t("highlights")}
                    </h5>
                    <ul className="list-disc list-outside ml-5 space-y-1.5 text-sm sm:text-base text-muted-foreground">
                      {project.details.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            </div>
          </ScrollArea>
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </div>
  );
};

export default ProjectsSection;
