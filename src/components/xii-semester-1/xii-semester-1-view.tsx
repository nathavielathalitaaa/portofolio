"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  ChevronLeft,
  ChevronRight,
  Expand,
  FileText,
  Image as ImageIcon,
  Play,
  Sprout,
  X,
} from "lucide-react";
import {
  XII_SEMESTER_1_DATA,
  type VerifiedCertificateItem,
  type VisualDocumentationVideo,
  type XiiSemester1Data,
} from "@/data/xii-semester-1";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { normalizeLocale, pickLocalized } from "@/lib/i18n-utils";
import { safeHref, safeMediaUrl } from "@/lib/sanitize";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  EditorialMediaFrame,
  EditorialSectionReveal,
  EditorialStaggerGroup,
  EditorialStaggerItem,
  EditorialTextReveal,
  useActiveSection,
} from "@/components/xii-semester-1/editorial-motion";

const SECTION_IDS = [
  "cover",
  "refleksi",
  "karakter",
  "tantangan",
  "lomba",
  "dokumentasi",
  "pesan",
];

function EditorialSectionHeader({
  number,
  title,
  subtitle,
  action,
}: {
  number: string;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-10 border-b border-border pb-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs tracking-widest text-muted-foreground">
            {number}
          </span>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            {title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm sm:text-base leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  );
}

function ViewportVideoCard({
  video,
  label,
  reducedMotion,
  onOpen,
  className,
}: {
  video: VisualDocumentationVideo;
  label: string;
  reducedMotion: boolean;
  onOpen: () => void;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLButtonElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  const videoSrc = safeMediaUrl(video.src);
  const posterSrc = safeMediaUrl(video.poster);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    if (isVisible && !reducedMotion) {
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Autoplay may be blocked by browser policy; poster remains visible.
        });
      }
    } else {
      vid.pause();
    }
  }, [isVisible, reducedMotion]);

  return (
    <button
      ref={containerRef}
      type="button"
      onClick={onOpen}
      aria-label={label}
      className={cn(
        "group relative w-full overflow-hidden border border-border bg-card text-left transition-colors hover:border-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring",
        video.aspectRatio === "9/16" ? "aspect-[9/16]" : "aspect-video",
        className
      )}
    >
      <video
        ref={videoRef}
        src={videoSrc}
        poster={posterSrc}
        preload="none"
        muted
        loop
        playsInline
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent px-3 py-2.5 text-white">
        <span className="font-mono text-[10px] uppercase tracking-wider">
          {Math.round(video.durationSeconds)}s
        </span>
        <span className="flex h-7 w-7 items-center justify-center border border-white/30 bg-black/50">
          <Play className="h-3.5 w-3.5 fill-current pl-0.5" />
        </span>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3.5 py-3 text-white">
        <span className="truncate text-xs font-medium">{label}</span>
        <Expand className="h-3.5 w-3.5 shrink-0 opacity-80" />
      </div>
    </button>
  );
}

export function XiiSemester1View({
  data = XII_SEMESTER_1_DATA,
}: {
  data?: XiiSemester1Data;
}) {
  const rawLocale = useLocale();
  const locale = normalizeLocale(rawLocale);
  const t = useTranslations("XiiSemester1");
  const { reducedMotion } = usePerfProfile();

  const activeSection = useActiveSection(SECTION_IDS);
  const [activePortfolioTab, setActivePortfolioTab] = useState<
    "competition" | "training"
  >("competition");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("all");
  const [selectedCertificate, setSelectedCertificate] =
    useState<VerifiedCertificateItem | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const navItems = useMemo(
    () => [
      { id: "cover", label: t("nav.cover") },
      { id: "refleksi", label: t("nav.refleksi") },
      { id: "karakter", label: t("nav.karakter") },
      { id: "tantangan", label: t("nav.tantangan") },
      { id: "lomba", label: t("nav.lomba") },
      { id: "dokumentasi", label: t("nav.dokumentasi") },
      { id: "pesan", label: t("nav.pesan") },
    ],
    [t]
  );

  const activeGroup =
    activePortfolioTab === "competition"
      ? data.competitions
      : data.trainingPrograms;

  const filteredPortfolioItems = useMemo(() => {
    if (selectedSubCategory === "all") {
      return activeGroup.items;
    }
    return activeGroup.items.filter(
      (item) => item.subCategoryId === selectedSubCategory
    );
  }, [activeGroup.items, selectedSubCategory]);

  const handleTabChange = (tab: "competition" | "training") => {
    setActivePortfolioTab(tab);
    setSelectedSubCategory("all");
  };

  const videos = data.visualDocumentation.videos;
  const featuredVideo = videos.find((v) => v.featured) ?? videos[0] ?? null;
  const secondaryVideos = videos.filter((v) => v.id !== featuredVideo?.id);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || videos.length === 0) return null;
      return (prev - 1 + videos.length) % videos.length;
    });
  }, [videos.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || videos.length === 0) return null;
      return (prev + 1) % videos.length;
    });
  }, [videos.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const activeLightboxVideo: VisualDocumentationVideo | null =
    lightboxIndex !== null && videos[lightboxIndex]
      ? videos[lightboxIndex]
      : null;

  const coverPhotoSrc = safeMediaUrl(data.cover.photoUrl);
  const charMainSrc = safeMediaUrl(data.characterAchievement.mainMediaUrl);
  const charFinalSrc = safeMediaUrl(data.characterAchievement.finalMediaUrl);
  const charSummary = pickLocalized(data.characterAchievement.summary, locale);
  const charReflection = pickLocalized(
    data.characterAchievement.reflection,
    locale
  );

  const closingEntries = [
    {
      number: "01",
      label: t("sections.personalLabel"),
      content: pickLocalized(data.closingMessages.personalMessage, locale),
    },
    {
      number: "02",
      label: t("sections.parentLabel"),
      content: pickLocalized(data.closingMessages.parentMessage, locale),
    },
    {
      number: "03",
      label: t("sections.teacherLabel"),
      content: pickLocalized(data.closingMessages.teacherMessage, locale),
    },
    {
      number: "04",
      label: t("sections.closingLabel"),
      content: pickLocalized(data.closingMessages.closingStatement, locale),
    },
  ];

  const totalPortfolioCount =
    data.competitions.items.length + data.trainingPrograms.items.length;

  return (
    <div className="min-h-screen bg-background text-foreground pb-28">
      {/* Preserved Sticky Sub-Navbar */}
      <div className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 py-2.5 pl-4 pr-36 sm:pl-6 sm:pr-44">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("backToPortfolio")}</span>
          </Link>

          <nav
            aria-label="XII Semester 1 sections"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/50 text-foreground/85 hover:bg-primary hover:text-primary-foreground"
                  )}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <Link
            href="/xi-semester-2"
            className="hidden md:inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <span>{t("prevSemesterLink")}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-24 sm:space-y-32 px-4 pt-12 sm:px-6 sm:pt-16">
        {/* 01. COVER / IDENTITAS */}
        <EditorialSectionReveal id="cover">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7 space-y-8">
              <EditorialTextReveal>
                <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-widest text-muted-foreground">
                  <span>01</span>
                  <span className="h-px w-8 bg-border" />
                  <span>{t("badge")}</span>
                </div>
              </EditorialTextReveal>

              <EditorialTextReveal delay={0.06}>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-bold leading-[1.12] tracking-tight text-foreground">
                  {pickLocalized(data.cover.title, locale)}
                </h1>
              </EditorialTextReveal>

              <EditorialTextReveal delay={0.12}>
                <dl className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-border">
                  <div className="border-r border-b border-border p-4 sm:p-5">
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("nameLabel")}
                    </dt>
                    <dd className="mt-1.5 font-display text-sm sm:text-base font-semibold text-foreground">
                      {data.cover.name}
                    </dd>
                  </div>
                  <div className="border-r border-b border-border p-4 sm:p-5">
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("classLabel")}
                    </dt>
                    <dd className="mt-1.5 font-display text-sm sm:text-base font-semibold text-foreground">
                      {data.cover.className}
                    </dd>
                  </div>
                  <div className="border-r border-b border-border p-4 sm:p-5">
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("semesterLabel")}
                    </dt>
                    <dd className="mt-1.5 font-display text-sm sm:text-base font-semibold text-foreground">
                      {data.cover.semester}
                    </dd>
                  </div>
                  <div className="border-r border-b border-border p-4 sm:p-5">
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("academicYearLabel")}
                    </dt>
                    <dd className="mt-1.5 font-display text-sm sm:text-base font-semibold text-foreground">
                      {data.cover.academicYear}
                    </dd>
                  </div>
                </dl>
              </EditorialTextReveal>
            </div>

            <div className="lg:col-span-5">
              <EditorialMediaFrame
                enableParallax={Boolean(coverPhotoSrc)}
                className="aspect-[3/4] w-full border border-border bg-card"
              >
                {coverPhotoSrc ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={coverPhotoSrc}
                    alt={data.cover.name}
                    className="h-full w-full object-cover object-[55%_28%] transition-transform duration-700 hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
                    <div className="flex h-12 w-12 items-center justify-center border border-border bg-secondary/40 text-muted-foreground">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                    <p className="font-display text-xs uppercase tracking-widest text-foreground">
                      {t("photoPlaceholderTitle")}
                    </p>
                    <p className="max-w-[220px] text-xs leading-relaxed text-muted-foreground">
                      {t("photoPlaceholderHint")}
                    </p>
                  </div>
                )}
              </EditorialMediaFrame>
            </div>
          </div>
        </EditorialSectionReveal>

        {/* 02. REFLEKSI UMUM */}
        <EditorialSectionReveal id="refleksi">
          <EditorialSectionHeader
            number={t("sections.refleksiNumber")}
            title={t("sections.refleksiTitle")}
            subtitle={t("sections.refleksiSubtitle")}
            action={
              <Link
                href="/xi-semester-2"
                className="inline-flex items-center gap-1.5 border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
              >
                <span>{t("prevSemesterLink")}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <EditorialStaggerGroup className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border">
            {data.generalReflection.map((entry, idx) => {
              const text = pickLocalized(entry.content, locale).trim();
              return (
                <EditorialStaggerItem
                  key={entry.key}
                  className="border-r border-b border-border bg-card/40 p-6 sm:p-8 transition-colors hover:bg-card/80"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs text-muted-foreground">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base sm:text-lg font-semibold text-foreground">
                    {pickLocalized(entry.label, locale)}
                  </h3>
                  <p
                    className={cn(
                      "mt-3 text-sm sm:text-base leading-relaxed",
                      text
                        ? "text-foreground/90"
                        : "italic text-muted-foreground/80"
                    )}
                  >
                    {text || t("sections.refleksiPlaceholder")}
                  </p>
                </EditorialStaggerItem>
              );
            })}
          </EditorialStaggerGroup>
        </EditorialSectionReveal>

        {/* 03. CAPAIAN KARAKTER */}
        <EditorialSectionReveal id="karakter">
          <EditorialSectionHeader
            number={t("sections.karakterNumber")}
            title={t("sections.karakterTitle")}
            subtitle={t("sections.karakterSubtitle")}
          />

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <div className="border border-border bg-card/50 p-6 sm:p-7 space-y-5">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  <Sprout className="h-4 w-4 text-foreground" />
                  <span>{t("sections.plantsLabel")}</span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug text-foreground">
                  {pickLocalized(data.characterAchievement.title, locale)}
                </h3>

                <div className="flex flex-wrap gap-2">
                  {data.characterAchievement.plants.map((plant, idx) => (
                    <span
                      key={idx}
                      className="border border-border bg-secondary/60 px-3 py-1 text-xs font-medium text-foreground"
                    >
                      {pickLocalized(plant, locale)}
                    </span>
                  ))}
                </div>

                <div className="border-t border-border pt-4 space-y-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("sections.characterSummaryLabel")}
                    </p>
                    <p
                      className={cn(
                        "mt-1.5 text-sm leading-relaxed",
                        charSummary.trim()
                          ? "text-foreground/90"
                          : "italic text-muted-foreground/80"
                      )}
                    >
                      {charSummary.trim() ||
                        t("sections.characterSummaryPlaceholder")}
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("sections.characterReflectionLabel")}
                    </p>
                    <p
                      className={cn(
                        "mt-1.5 text-sm leading-relaxed",
                        charReflection.trim()
                          ? "text-foreground/90"
                          : "italic text-muted-foreground/80"
                      )}
                    >
                      {charReflection.trim() ||
                        t("sections.characterReflectionPlaceholder")}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-6 sm:grid-cols-2">
              <div className="space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {t("sections.activityMediaLabel")}
                </p>
                <EditorialMediaFrame
                  enableParallax={Boolean(charMainSrc)}
                  className="aspect-[4/5] border border-border bg-card/40"
                >
                  {charMainSrc ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={charMainSrc}
                      alt={t("sections.activityMediaLabel")}
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
                      <ImageIcon className="h-5 w-5 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {t("sections.mediaPlaceholder")}
                      </span>
                    </div>
                  )}
                </EditorialMediaFrame>
              </div>

              <div className="space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {t("sections.finalMediaLabel")}
                </p>
                <EditorialMediaFrame
                  enableParallax={Boolean(charFinalSrc)}
                  className="aspect-[4/5] border border-border bg-card/40"
                >
                  {charFinalSrc ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={charFinalSrc}
                      alt={t("sections.finalMediaLabel")}
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
                      <ImageIcon className="h-5 w-5 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {t("sections.mediaPlaceholder")}
                      </span>
                    </div>
                  )}
                </EditorialMediaFrame>
              </div>
            </div>
          </div>
        </EditorialSectionReveal>

        {/* 04. TANTANGAN & PEMBELAJARAN */}
        <EditorialSectionReveal id="tantangan">
          <EditorialSectionHeader
            number={t("sections.tantanganNumber")}
            title={t("sections.tantanganTitle")}
            subtitle={t("sections.tantanganSubtitle")}
          />

          <div className="grid gap-12 lg:grid-cols-12">
            {/* Group A: Challenges & Solutions */}
            <div className="lg:col-span-6 space-y-4">
              <h3 className="font-display text-base sm:text-lg font-semibold text-foreground">
                {t("sections.challengesHeading")}
              </h3>

              {data.challengesLearning.challenges.length === 0 ? (
                <div className="border border-dashed border-border bg-card/30 p-8 text-sm italic text-muted-foreground">
                  {t("sections.challengesEmpty")}
                </div>
              ) : (
                <EditorialStaggerGroup className="space-y-4">
                  {data.challengesLearning.challenges.map((item) => {
                    const evidenceHref = safeHref(item.evidenceUrl);
                    const hasEvidence =
                      Boolean(item.evidenceUrl) && evidenceHref !== "#";
                    return (
                      <EditorialStaggerItem
                        key={item.id}
                        className="border border-border bg-card/50 p-5 space-y-3"
                      >
                        <h4 className="font-display text-sm sm:text-base font-semibold text-foreground">
                          {pickLocalized(item.title, locale)}
                        </h4>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {pickLocalized(item.description, locale)}
                        </p>
                        <div className="border-t border-border pt-3">
                          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                            {t("sections.solutionLabel")}
                          </span>
                          <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                            {pickLocalized(item.solution, locale)}
                          </p>
                        </div>
                        {hasEvidence ? (
                          <a
                            href={evidenceHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground"
                          >
                            <span>{t("sections.evidenceLabel")}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ) : null}
                      </EditorialStaggerItem>
                    );
                  })}
                </EditorialStaggerGroup>
              )}
            </div>

            {/* Group B: Skills Learned */}
            <div className="lg:col-span-6 space-y-4">
              <h3 className="font-display text-base sm:text-lg font-semibold text-foreground">
                {t("sections.skillsHeading")}
              </h3>

              {data.challengesLearning.skills.length === 0 ? (
                <div className="border border-dashed border-border bg-card/30 p-8 text-sm italic text-muted-foreground">
                  {t("sections.skillsEmpty")}
                </div>
              ) : (
                <EditorialStaggerGroup className="space-y-4">
                  {data.challengesLearning.skills.map((skill) => (
                    <EditorialStaggerItem
                      key={skill.id}
                      className="border border-border bg-card/50 p-5 space-y-2.5"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <h4 className="font-display text-sm sm:text-base font-semibold text-foreground">
                          {pickLocalized(skill.name, locale)}
                        </h4>
                        {typeof skill.percentage === "number" ? (
                          <span className="font-mono text-xs text-muted-foreground">
                            {skill.percentage}%
                          </span>
                        ) : null}
                      </div>
                      <p className="font-mono text-xs text-muted-foreground">
                        {pickLocalized(skill.competencies, locale)}
                      </p>
                      <p className="text-sm leading-relaxed text-foreground/90">
                        {pickLocalized(skill.description, locale)}
                      </p>
                      {typeof skill.percentage === "number" ? (
                        <div className="h-1 w-full bg-secondary">
                          <div
                            className="h-full bg-foreground transition-all duration-700"
                            style={{
                              width: `${Math.min(100, Math.max(0, skill.percentage))}%`,
                            }}
                          />
                        </div>
                      ) : null}
                    </EditorialStaggerItem>
                  ))}
                </EditorialStaggerGroup>
              )}
            </div>
          </div>
        </EditorialSectionReveal>

        {/* 05. PORTOFOLIO LOMBA & KOMPETENSI */}
        <EditorialSectionReveal id="lomba">
          <EditorialSectionHeader
            number={t("sections.lombaNumber")}
            title={t("sections.lombaTitle")}
            subtitle={t("sections.lombaSubtitle")}
            action={
              <div className="flex items-center gap-6 border border-border bg-card/50 px-4 py-2.5">
                <div>
                  <span className="block font-display text-lg font-bold text-foreground">
                    {totalPortfolioCount}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t("sections.totalLabel")}
                  </span>
                </div>
                <div className="h-7 w-px bg-border" />
                <div>
                  <span className="block font-display text-lg font-bold text-foreground">
                    {data.competitions.items.length}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t("sections.competitionsTab")}
                  </span>
                </div>
                <div className="h-7 w-px bg-border" />
                <div>
                  <span className="block font-display text-lg font-bold text-foreground">
                    {data.trainingPrograms.items.length}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t("sections.trainingsTab")}
                  </span>
                </div>
              </div>
            }
          />

          {/* Primary Tabs: Kompetisi vs Pengembangan Kompetensi */}
          <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-border pb-4">
            <button
              type="button"
              onClick={() => handleTabChange("competition")}
              className={cn(
                "border px-5 py-2 text-xs sm:text-sm font-semibold transition-colors",
                activePortfolioTab === "competition"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card/60 text-foreground hover:bg-secondary"
              )}
            >
              {t("sections.competitionsTab")} ({data.competitions.items.length})
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("training")}
              className={cn(
                "border px-5 py-2 text-xs sm:text-sm font-semibold transition-colors",
                activePortfolioTab === "training"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card/60 text-foreground hover:bg-secondary"
              )}
            >
              {t("sections.trainingsTab")} (
              {data.trainingPrograms.items.length})
            </button>
          </div>

          {/* Secondary Sub-category Filter Pills */}
          <div className="mb-8 flex flex-wrap items-center gap-2">
            {activeGroup.categories.map((cat) => {
              const isSelected = selectedSubCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedSubCategory(cat.id)}
                  className={cn(
                    "border px-3.5 py-1.5 text-xs font-medium transition-colors",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  {cat.id === "all"
                    ? t("sections.allCategories")
                    : pickLocalized(cat.label, locale)}
                </button>
              );
            })}
          </div>

          {filteredPortfolioItems.length === 0 ? (
            <div className="border border-dashed border-border bg-card/30 p-10 text-center text-sm italic text-muted-foreground">
              {t("sections.competitionsEmpty")}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPortfolioItems.map((item) => {
                const thumbSrc = safeMediaUrl(item.thumbPath);
                const achievementText = pickLocalized(
                  item.achievement,
                  locale
                ).trim();
                const dateText = pickLocalized(item.date, locale);
                return (
                  <article
                    key={item.id}
                    className="group flex flex-col border border-border bg-card/50 transition-colors hover:bg-card"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden border-b border-border bg-secondary/40">
                      {thumbSrc ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={thumbSrc}
                          alt={pickLocalized(item.title, locale)}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : null}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
                          <span className="truncate">
                            {pickLocalized(item.organizer, locale)}
                          </span>
                          <span className="shrink-0">{dateText}</span>
                        </div>

                        <h3 className="font-display text-base font-semibold leading-snug text-foreground">
                          {pickLocalized(item.title, locale)}
                        </h3>

                        {achievementText ? (
                          <div className="inline-flex items-center gap-1.5 border border-border bg-secondary/60 px-2.5 py-1 text-xs font-medium text-foreground">
                            <Award className="h-3.5 w-3.5 shrink-0" />
                            <span>{achievementText}</span>
                          </div>
                        ) : null}

                        <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground line-clamp-3">
                          {pickLocalized(item.description, locale)}
                        </p>
                      </div>

                      <div className="border-t border-border pt-3">
                        <button
                          type="button"
                          onClick={() => setSelectedCertificate(item)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground hover:underline"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>{t("sections.viewCertificate")}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </EditorialSectionReveal>

        {/* 06. DOKUMENTASI VISUAL (7 Viewport-Aware Videos) */}
        <EditorialSectionReveal id="dokumentasi">
          <EditorialSectionHeader
            number={t("sections.dokumentasiNumber")}
            title={t("sections.dokumentasiTitle")}
            subtitle={t("sections.dokumentasiSubtitle")}
          />

          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {featuredVideo ? (
              <div className="lg:col-span-5">
                <ViewportVideoCard
                  video={featuredVideo}
                  label={pickLocalized(featuredVideo.label, locale)}
                  reducedMotion={reducedMotion}
                  onOpen={() => {
                    const idx = videos.findIndex(
                      (v) => v.id === featuredVideo.id
                    );
                    if (idx !== -1) setLightboxIndex(idx);
                  }}
                />
              </div>
            ) : null}

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {secondaryVideos.map((video) => {
                const idx = videos.findIndex((v) => v.id === video.id);
                return (
                  <div
                    key={video.id}
                    className={cn(
                      video.aspectRatio === "16/9" ? "sm:col-span-2" : ""
                    )}
                  >
                    <ViewportVideoCard
                      video={video}
                      label={pickLocalized(video.label, locale)}
                      reducedMotion={reducedMotion}
                      onOpen={() => {
                        if (idx !== -1) setLightboxIndex(idx);
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </EditorialSectionReveal>

        {/* 07. KESAN & PESAN */}
        <EditorialSectionReveal id="pesan">
          <EditorialSectionHeader
            number={t("sections.pesanNumber")}
            title={t("sections.pesanTitle")}
            subtitle={t("sections.pesanSubtitle")}
          />

          <EditorialStaggerGroup className="grid gap-6 md:grid-cols-2">
            {closingEntries.map((entry) => {
              const hasContent = entry.content.trim().length > 0;
              return (
                <EditorialStaggerItem
                  key={entry.number}
                  className="border border-border bg-card/50 p-6 sm:p-8 space-y-3"
                >
                  <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                    <span>{entry.number}</span>
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-semibold text-foreground">
                    {entry.label}
                  </h3>
                  <p
                    className={cn(
                      "text-sm sm:text-base leading-relaxed",
                      hasContent
                        ? "text-foreground/90"
                        : "italic text-muted-foreground/80"
                    )}
                  >
                    {hasContent ? entry.content : t("sections.messagePlaceholder")}
                  </p>
                </EditorialStaggerItem>
              );
            })}
          </EditorialStaggerGroup>
        </EditorialSectionReveal>
      </main>

      {/* Lazy-Loaded Certificate Preview Dialog */}
      <Dialog
        open={selectedCertificate !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedCertificate(null);
        }}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedCertificate ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-lg sm:text-xl">
                  {pickLocalized(selectedCertificate.title, locale)}
                </DialogTitle>
                <DialogDescription>
                  {pickLocalized(selectedCertificate.organizer, locale)} ·{" "}
                  {pickLocalized(selectedCertificate.date, locale)}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-2 space-y-4">
                {safeMediaUrl(selectedCertificate.previewPath) ? (
                  <div className="overflow-hidden border border-border bg-secondary/30">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={safeMediaUrl(selectedCertificate.previewPath)}
                      alt={pickLocalized(selectedCertificate.title, locale)}
                      loading="lazy"
                      className="w-full h-auto max-h-[60vh] object-contain mx-auto"
                    />
                  </div>
                ) : null}

                <div className="grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("sections.organizerLabel")}
                    </span>
                    <p className="mt-0.5 font-medium text-foreground">
                      {pickLocalized(selectedCertificate.organizer, locale)}
                    </p>
                  </div>
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("sections.dateLabel")}
                    </span>
                    <p className="mt-0.5 font-medium text-foreground">
                      {pickLocalized(selectedCertificate.date, locale)}
                    </p>
                  </div>
                  {pickLocalized(selectedCertificate.achievement, locale) ? (
                    <div className="sm:col-span-2">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        {t("sections.achievementLabel")}
                      </span>
                      <p className="mt-0.5 font-medium text-foreground">
                        {pickLocalized(selectedCertificate.achievement, locale)}
                      </p>
                    </div>
                  ) : null}
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {pickLocalized(selectedCertificate.description, locale)}
                </p>

                {safeHref(selectedCertificate.originalPath) !== "#" ? (
                  <div className="flex justify-end border-t border-border pt-4">
                    <a
                      href={safeHref(selectedCertificate.originalPath)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border border-primary bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                    >
                      <span>{t("sections.openOriginalDocument")}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Editorial Video Lightbox Viewer */}
      {activeLightboxVideo && lightboxIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={pickLocalized(activeLightboxVideo.label, locale)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-4 backdrop-blur-lg"
          onClick={closeLightbox}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="font-display text-sm font-semibold text-foreground">
                  {pickLocalized(activeLightboxVideo.label, locale)}
                </span>
                <span className="bg-secondary px-2 py-0.5 font-mono text-xs text-muted-foreground">
                  {lightboxIndex + 1} / {videos.length}
                </span>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label={t("sections.closeLightbox")}
                className="p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center bg-black/90 p-3 sm:p-5">
              <video
                key={activeLightboxVideo.src}
                src={safeMediaUrl(activeLightboxVideo.src)}
                poster={safeMediaUrl(activeLightboxVideo.poster)}
                controls
                autoPlay
                playsInline
                className="max-h-[72vh] w-auto max-w-full"
              />

              {videos.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous"
                    className="absolute left-3 top-1/2 -translate-y-1/2 border border-white/25 bg-black/65 p-2 text-white transition-colors hover:bg-black/85"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next"
                    className="absolute right-3 top-1/2 -translate-y-1/2 border border-white/25 bg-black/65 p-2 text-white transition-colors hover:bg-black/85"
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
