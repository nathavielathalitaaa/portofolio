"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Image as ImageIcon,
  Play,
  Printer,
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
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  EditorialMediaFrame,
  EditorialScrollRuler,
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
  "pesan",
];

const CONTACT_SHEET_FRAMES = [
  {
    src: "/assets/semester-xii-1/identity/portrait.webp",
    tag: "01",
    alt: "Identity Portrait",
  },
  {
    src: "/assets/semester-xii-1/videos/posters/poster-1.webp",
    tag: "02",
    alt: "Hydroponic Documentation",
  },
  {
    src: "/assets/semester-xii-1/certificates/thumbs/brand-ui-2026.webp",
    tag: "03",
    alt: "BRAND UI 2026",
  },
  {
    src: "/assets/semester-xii-1/certificates/thumbs/samsung-sic-batch8.webp",
    tag: "04",
    alt: "Samsung Innovation Campus",
  },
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
    <EditorialTextReveal className="mb-12 sm:mb-16 border-b border-border pb-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs font-semibold tracking-widest text-blue-600 dark:text-blue-400">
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
    </EditorialTextReveal>
  );
}

function EditorialVideoCard({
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
      { rootMargin: "120px", threshold: 0.35 }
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
          // Autoplay may be blocked; poster remains visible.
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
        "group relative w-full overflow-hidden border border-border bg-card text-left transition-colors hover:border-blue-600/50 dark:hover:border-blue-400/50 focus:outline-none focus:ring-2 focus:ring-ring",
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
  const [plateMode, setPlateMode] = useState<"plate" | "contact">("plate");
  const [selectedCertificate, setSelectedCertificate] =
    useState<VerifiedCertificateItem | null>(null);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState<number | null>(
    null
  );

  const videos = data.visualDocumentation.videos;
  const featuredVideo = videos.find((v) => v.featured) ?? videos[0] ?? null;
  const secondaryVideos = videos.filter((v) => v.id !== featuredVideo?.id);
  const activeVideo =
    selectedVideoIndex !== null && videos[selectedVideoIndex]
      ? videos[selectedVideoIndex]
      : null;

  const navItems = useMemo(
    () => [
      { id: "cover", label: t("nav.cover") },
      { id: "refleksi", label: t("nav.refleksi") },
      { id: "karakter", label: t("nav.karakter") },
      { id: "tantangan", label: t("nav.tantangan") },
      { id: "lomba", label: t("nav.lomba") },
      { id: "pesan", label: t("nav.pesan") },
    ],
    [t]
  );

  const allPortfolioItems = useMemo(
    () => [...data.competitions.items, ...data.trainingPrograms.items],
    [data.competitions.items, data.trainingPrograms.items]
  );

  const coverPhotoSrc = safeMediaUrl(data.cover.photoUrl);
  const charSummary = pickLocalized(data.characterAchievement.summary, locale);
  const charReflection = pickLocalized(
    data.characterAchievement.reflection,
    locale
  );
  const plantsText = data.characterAchievement.plants
    .map((p) => pickLocalized(p, locale))
    .join(" & ");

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

  const mainDisplayTitle =
    locale === "en" ? "Self-Reflection" : "Refleksi Diri";

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-background text-foreground pb-32 print:bg-white print:text-black print:pb-8">
      {/* Preserved Sticky Sub-Navbar with Scroll-Linked Cobalt Ruler */}
      <div className="sticky top-0 z-30 border-b border-border bg-[#FAF9F6]/90 dark:bg-background/90 backdrop-blur-xl shadow-sm print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 py-2.5 pl-4 pr-36 sm:pl-6 sm:pr-44">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 px-1.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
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
                      ? "bg-blue-600 text-white dark:bg-blue-500"
                      : "bg-secondary/60 text-foreground/80 hover:bg-secondary hover:text-foreground"
                  )}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <Link
            href="/xi-semester-2"
            className="hidden md:inline-flex shrink-0 items-center gap-1 border-b border-border/80 pb-0.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
          >
            <span>{t("prevSemesterLink")}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <EditorialScrollRuler />
      </div>

      <main className="mx-auto max-w-6xl space-y-32 sm:space-y-44 px-4 pt-12 sm:px-6 sm:pt-16 print:space-y-12 print:pt-4">
        {/* 01. COVER / IDENTITAS */}
        <EditorialSectionReveal id="cover">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7 space-y-8">
              <EditorialTextReveal>
                <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-widest text-muted-foreground">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    01
                  </span>
                  <span className="h-px w-8 bg-border" />
                  <span>{t("badge")}</span>
                </div>
              </EditorialTextReveal>

              {/* Display Lockup & Serif x Grotesque Pairing */}
              <EditorialTextReveal delay={0.06} className="space-y-3">
                <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl font-normal leading-[1.06] tracking-tight text-foreground">
                  {mainDisplayTitle}
                </h1>
                <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.22em] text-muted-foreground">
                  {t("cover.subKicker")}
                </p>
              </EditorialTextReveal>

              {/* Editorial Spec Masthead Strip */}
              <EditorialTextReveal delay={0.12}>
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-border py-3.5">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      {t("nameLabel")}
                    </dt>
                    <dd className="mt-1 font-display text-xs sm:text-sm font-semibold text-foreground">
                      {data.cover.name}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      {t("classLabel")}
                    </dt>
                    <dd className="mt-1 font-display text-xs sm:text-sm font-semibold text-foreground">
                      {data.cover.className}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      {t("semesterLabel")}
                    </dt>
                    <dd className="mt-1 font-display text-xs sm:text-sm font-semibold text-foreground">
                      SMT 01
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      {t("academicYearLabel")}
                    </dt>
                    <dd className="mt-1 font-display text-xs sm:text-sm font-semibold text-foreground">
                      {data.cover.academicYear}
                    </dd>
                  </div>
                </dl>
              </EditorialTextReveal>

              {/* Refined Editorial Pull Quote */}
              <EditorialTextReveal delay={0.18}>
                <blockquote className="border-l-2 border-blue-600 dark:border-blue-400 pl-4 font-editorial italic text-xl sm:text-2xl leading-relaxed text-foreground/85">
                  &ldquo;{t("cover.pullQuote")}&rdquo;
                </blockquote>
              </EditorialTextReveal>
            </div>

            {/* Curated Photo Plate + Interactive Contact Sheet */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {t("cover.plateTag")}
                </span>
                <div className="inline-flex border border-border bg-card/70 p-0.5 print:hidden">
                  <button
                    type="button"
                    onClick={() => setPlateMode("plate")}
                    className={cn(
                      "px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors",
                      plateMode === "plate"
                        ? "bg-blue-600 text-white dark:bg-blue-500"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t("cover.modePlate")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlateMode("contact")}
                    className={cn(
                      "px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors",
                      plateMode === "contact"
                        ? "bg-blue-600 text-white dark:bg-blue-500"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t("cover.modeContactSheet")}
                  </button>
                </div>
              </div>

              {plateMode === "plate" ? (
                <EditorialMediaFrame
                  enableParallax={Boolean(coverPhotoSrc)}
                  className="aspect-[3/4] w-full border border-border bg-card"
                >
                  {coverPhotoSrc ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={coverPhotoSrc}
                      alt={data.cover.name}
                      className="h-full w-full object-cover object-[55%_28%] contrast-[1.04] saturate-[0.92] brightness-[0.97] transition-transform duration-700 hover:scale-[1.02]"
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
              ) : (
                <div className="grid grid-cols-2 gap-2 border border-border bg-card p-2 aspect-[3/4]">
                  {CONTACT_SHEET_FRAMES.map((frame) => (
                    <div
                      key={frame.tag}
                      className="group relative overflow-hidden border border-border bg-secondary/30"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={safeMediaUrl(frame.src)}
                        alt={frame.alt}
                        loading="lazy"
                        className="h-full w-full object-cover contrast-[1.04] saturate-[0.92] brightness-[0.97] transition-transform duration-500 group-hover:scale-[1.05]"
                      />
                      <span className="pointer-events-none absolute left-2 top-2 bg-black/65 px-1.5 py-0.5 font-mono text-[10px] text-white">
                        {frame.tag}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <p className="font-editorial italic text-sm text-muted-foreground">
                {t("cover.plateCaption")}
              </p>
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
                className="inline-flex items-center gap-1.5 border-b border-border pb-1 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground hover:text-foreground print:hidden"
              >
                <span>{t("prevSemesterLink")}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_210px] items-start">
            <EditorialStaggerGroup className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border">
              {data.generalReflection.map((entry, idx) => {
                const text = pickLocalized(entry.content, locale).trim();
                return (
                  <EditorialStaggerItem
                    key={entry.key}
                    className="border-r border-b border-border bg-card/40 p-6 sm:p-8 transition-colors hover:bg-card/80"
                  >
                    <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
                      0{idx + 1}
                    </span>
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

            {/* Tufte-style Desktop Margin Sidenote */}
            <aside className="hidden xl:block border-l border-border pl-5 pt-1 space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
                {t("sidenotes.archiveLabel")}
              </p>
              <p className="font-editorial italic text-base leading-relaxed text-muted-foreground">
                {t("sidenotes.archiveText")}
              </p>
            </aside>
          </div>
        </EditorialSectionReveal>

        {/* 03. CAPAIAN KARAKTER (Typographic + 7-Video Editorial Gallery) */}
        <EditorialSectionReveal id="karakter">
          <EditorialSectionHeader
            number={t("sections.karakterNumber")}
            title={t("sections.karakterTitle")}
            subtitle={t("sections.karakterSubtitle")}
          />

          <div className="space-y-12">
            <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_210px] items-start">
              <EditorialStaggerGroup className="space-y-8">
                <EditorialStaggerItem>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold leading-snug tracking-tight text-foreground">
                    {pickLocalized(data.characterAchievement.title, locale)}
                  </h3>
                </EditorialStaggerItem>

                <EditorialStaggerItem>
                  <dl className="grid grid-cols-1 sm:grid-cols-3 border-t border-l border-border">
                    <div className="border-r border-b border-border p-4 sm:p-5">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        {t("sections.plantsLabel")}
                      </dt>
                      <dd className="mt-1.5 font-display text-sm font-semibold text-foreground">
                        {plantsText}
                      </dd>
                    </div>
                    <div className="border-r border-b border-border p-4 sm:p-5">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        {t("sections.karakterMediumLabel")}
                      </dt>
                      <dd className="mt-1.5 font-display text-sm font-semibold text-foreground">
                        {t("sections.karakterMediumValue")}
                      </dd>
                    </div>
                    <div className="border-r border-b border-border p-4 sm:p-5">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        {t("sections.karakterScopeLabel")}
                      </dt>
                      <dd className="mt-1.5 font-display text-sm font-semibold text-foreground">
                        {t("sections.karakterStatusValue")}
                      </dd>
                    </div>
                  </dl>
                </EditorialStaggerItem>

                <EditorialStaggerItem className="grid gap-6 sm:grid-cols-2 border-t border-border pt-6">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("sections.characterSummaryLabel")}
                    </p>
                    <p
                      className={cn(
                        "mt-2 text-sm sm:text-base leading-relaxed",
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
                        "mt-2 text-sm sm:text-base leading-relaxed",
                        charReflection.trim()
                          ? "text-foreground/90"
                          : "italic text-muted-foreground/80"
                      )}
                    >
                      {charReflection.trim() ||
                        t("sections.characterReflectionPlaceholder")}
                    </p>
                  </div>
                </EditorialStaggerItem>
              </EditorialStaggerGroup>

              {/* Tufte-style Desktop Margin Sidenote */}
              <aside className="hidden xl:block border-l border-border pl-5 pt-1 space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
                  {t("sidenotes.hydroLabel")}
                </p>
                <p className="font-editorial italic text-base leading-relaxed text-muted-foreground">
                  {t("sidenotes.hydroText")}
                </p>
              </aside>
            </div>

            {/* 7-Video Viewport-Aware Editorial Gallery */}
            <div className="grid gap-6 lg:grid-cols-12 items-start border-t border-border pt-10 print:hidden">
              {featuredVideo ? (
                <div className="lg:col-span-5">
                  <EditorialVideoCard
                    video={featuredVideo}
                    label={pickLocalized(featuredVideo.label, locale)}
                    reducedMotion={reducedMotion}
                    onOpen={() => {
                      const idx = videos.findIndex(
                        (v) => v.id === featuredVideo.id
                      );
                      if (idx !== -1) setSelectedVideoIndex(idx);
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
                      <EditorialVideoCard
                        video={video}
                        label={pickLocalized(video.label, locale)}
                        reducedMotion={reducedMotion}
                        onOpen={() => {
                          if (idx !== -1) setSelectedVideoIndex(idx);
                        }}
                      />
                    </div>
                  );
                })}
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
                            className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-700"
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

        {/* 05. PORTOFOLIO LOMBA & KOMPETENSI (Unified 14-Entry Archive) */}
        <EditorialSectionReveal id="lomba">
          <EditorialSectionHeader
            number={t("sections.lombaNumber")}
            title={t("sections.lombaTitle")}
            subtitle={t("sections.lombaSubtitle")}
            action={
              <span className="inline-block border border-border bg-card/50 px-3.5 py-1.5 font-mono text-xs text-muted-foreground">
                {t("sections.portfolioCountLabel", {
                  count: allPortfolioItems.length,
                })}
              </span>
            }
          />

          <EditorialStaggerGroup className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {allPortfolioItems.map((item) => {
              const thumbSrc = safeMediaUrl(item.thumbPath);
              const titleText = pickLocalized(item.title, locale);
              return (
                <EditorialStaggerItem key={item.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedCertificate(item)}
                    aria-label={titleText}
                    className="group relative block w-full overflow-hidden border border-border bg-card text-left aspect-[4/3] focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {thumbSrc ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={thumbSrc}
                        alt={titleText}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    ) : null}

                    {/* Restrained scrim with obscured-by-default title */}
                    <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/85 via-black/40 to-black/10 p-3.5 sm:p-4 transition-colors duration-300 group-hover:from-black/90 group-hover:via-black/55">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-blue-300 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                        {item.portfolioGroup === "competition"
                          ? t("sections.categoryCompetition")
                          : t("sections.categoryTraining")}
                      </span>
                      <h3 className="mt-1 font-display text-xs sm:text-sm font-semibold leading-snug text-white blur-[3px] opacity-45 transition-all duration-300 group-hover:blur-0 group-hover:opacity-100 group-focus-visible:blur-0 group-focus-visible:opacity-100 line-clamp-2">
                        {titleText}
                      </h3>
                    </div>
                  </button>
                </EditorialStaggerItem>
              );
            })}
          </EditorialStaggerGroup>
        </EditorialSectionReveal>

        {/* 06. KESAN & PESAN + PRINT-TO-ZINE COLOPHON */}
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
                  <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
                    {entry.number}
                  </span>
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

          {/* Understated Colophon + Print-to-Zine Export */}
          <footer className="mt-16 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              {t("colophon.issueTag")}
            </p>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex w-fit items-center gap-2 border border-border bg-card px-4 py-2 font-mono text-xs font-medium text-foreground transition-colors hover:border-blue-600/50 hover:text-blue-600 dark:hover:border-blue-400/50 dark:hover:text-blue-400 print:hidden"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{t("colophon.exportZine")}</span>
            </button>
          </footer>
        </EditorialSectionReveal>
      </main>

      {/* Character Achievement Video Lightbox Dialog */}
      <Dialog
        open={activeVideo !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedVideoIndex(null);
        }}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto print:hidden">
          {activeVideo && selectedVideoIndex !== null ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-base sm:text-lg">
                  {pickLocalized(activeVideo.label, locale)}
                </DialogTitle>
                <DialogDescription className="font-mono text-xs">
                  {selectedVideoIndex + 1} / {videos.length} ·{" "}
                  {Math.round(activeVideo.durationSeconds)}s
                </DialogDescription>
              </DialogHeader>

              <div className="relative flex items-center justify-center bg-black p-2">
                <video
                  key={activeVideo.src}
                  src={safeMediaUrl(activeVideo.src)}
                  poster={safeMediaUrl(activeVideo.poster)}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[68vh] w-auto max-w-full"
                />
              </div>

              {videos.length > 1 ? (
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedVideoIndex(
                        (selectedVideoIndex - 1 + videos.length) % videos.length
                      )
                    }
                    className="inline-flex items-center gap-1.5 border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedVideoIndex(
                        (selectedVideoIndex + 1) % videos.length
                      )
                    }
                    className="inline-flex items-center gap-1.5 border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ) : null}
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* 7-Item Certificate Detail Dialog */}
      <Dialog
        open={selectedCertificate !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedCertificate(null);
        }}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto print:hidden">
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
                      className="w-full h-auto max-h-[58vh] object-contain mx-auto"
                    />
                  </div>
                ) : null}

                <dl className="grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("sections.organizerLabel")}
                    </dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {pickLocalized(selectedCertificate.organizer, locale)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("sections.dateLabel")}
                    </dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {pickLocalized(selectedCertificate.date, locale)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("sections.categoryLabel")}
                    </dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {selectedCertificate.portfolioGroup === "competition"
                        ? t("sections.categoryCompetition")
                        : t("sections.categoryTraining")}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t("sections.achievementLabel")}
                    </dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {pickLocalized(selectedCertificate.achievement, locale)}
                    </dd>
                  </div>
                </dl>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {pickLocalized(selectedCertificate.description, locale)}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <DialogClose asChild>
                    <button
                      type="button"
                      className="border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
                    >
                      {t("sections.closeLightbox")}
                    </button>
                  </DialogClose>

                  {safeHref(selectedCertificate.originalPath) !== "#" ? (
                    <a
                      href={safeHref(selectedCertificate.originalPath)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border border-blue-600 bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:border-blue-500 dark:bg-blue-500"
                    >
                      <span>{t("sections.openOriginalDocument")}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
