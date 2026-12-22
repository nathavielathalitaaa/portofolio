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

const PROOF_STRIP_THUMBS = [
  {
    src: "/assets/semester-xii-1/certificates/thumbs/brand-ui-2026.webp",
    alt: "BRAND UI 2026",
  },
  {
    src: "/assets/semester-xii-1/certificates/thumbs/samsung-sic-batch8.webp",
    alt: "Samsung Innovation Campus",
  },
  {
    src: "/assets/semester-xii-1/certificates/thumbs/dicoding-dasar-ai.webp",
    alt: "Dicoding Dasar AI",
  },
  {
    src: "/assets/semester-xii-1/videos/posters/poster-1.webp",
    alt: "Hydroponic Documentation 1",
  },
  {
    src: "/assets/semester-xii-1/videos/posters/poster-6.webp",
    alt: "Hydroponic Documentation 6",
  },
];

function EditorialBand({
  id,
  number,
  isActive = false,
  marginalia,
  noBottomBorder = false,
  contentClassName,
  children,
}: {
  id: string;
  number: string;
  isActive?: boolean;
  marginalia?: React.ReactNode;
  noBottomBorder?: boolean;
  contentClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <EditorialSectionReveal
      id={id}
      className={cn(
        "grid grid-cols-1 lg:grid-cols-[56px_minmax(0,1fr)] xl:grid-cols-[72px_minmax(0,1fr)_240px]",
        !noBottomBorder && "border-b border-border/80"
      )}
    >
      {/* Track 1: Left Rail Chapter Stamp */}
      <div className="hidden lg:flex lg:row-span-2 xl:row-span-1 flex-col items-center border-r border-border/80 pt-20 pb-8 min-w-0">
        <div className="sticky top-24 flex flex-col items-center gap-2.5">
          <span
            aria-hidden="true"
            className={cn(
              "h-2 w-2 rounded-full transition-colors duration-300",
              isActive
                ? "bg-blue-600 dark:bg-blue-400"
                : "border border-muted-foreground/30 bg-transparent"
            )}
          />
          <span
            className={cn(
              "font-mono text-xs tracking-widest transition-colors duration-300",
              isActive
                ? "font-semibold text-foreground"
                : "text-muted-foreground/40"
            )}
          >
            {number}
          </span>
          <span className="h-10 w-px bg-border/80" />
        </div>
      </div>

      {/* Track 2: Main Content */}
      <div
        className={cn(
          "min-w-0 lg:col-start-2 px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-16 lg:py-20 print:py-8",
          contentClassName
        )}
      >
        {children}
      </div>

      {/* Track 3: Right Marginalia (folds below Track 2 at lg, side-by-side at xl) */}
      <aside className="min-w-0 border-t border-border/60 lg:col-start-2 lg:border-t lg:border-border/80 lg:border-l-0 xl:col-start-3 xl:row-start-1 xl:border-t-0 xl:border-l px-4 py-6 sm:px-6 lg:px-10 lg:py-6 xl:px-6 xl:py-20 print:py-6">
        {marginalia ? (
          <div className="xl:sticky xl:top-24 space-y-3">{marginalia}</div>
        ) : null}
      </aside>
    </EditorialSectionReveal>
  );
}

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
          <span className="font-mono text-xs font-semibold tracking-widest text-blue-600 dark:text-blue-400 lg:hidden">
            {number}
          </span>
          <h2 className="mt-1.5 lg:mt-0 font-editorial text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] font-normal tracking-tight text-foreground">
            {title}
          </h2>
          <p className="mt-2.5 max-w-xl text-sm sm:text-base leading-relaxed text-muted-foreground">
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
  const [selectedReflectionIndex, setSelectedReflectionIndex] =
    useState<number>(0);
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
    <div className="min-h-screen overflow-x-clip bg-[#FAF9F6] dark:bg-background text-foreground pb-16 print:bg-white print:text-black print:pb-8">
      {/* Preserved Sticky Sub-Navbar with Scroll-Linked Monochrome Ruler */}
      <div className="sticky top-0 z-30 border-b border-border/80 bg-[#FAF9F6]/90 dark:bg-background/90 backdrop-blur-xl shadow-sm print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 py-2.5 pl-4 pr-36 sm:pl-6 sm:pr-44">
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
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/60 text-foreground/80 hover:bg-secondary hover:text-foreground"
                  )}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
        <EditorialScrollRuler />
      </div>

      {/* Full-Width 3-Track Editorial Grid */}
      <main className="w-full">
        {/* 01. COVER / IDENTITAS */}
        <EditorialBand
          id="cover"
          number="01"
          isActive={activeSection === "cover"}
          marginalia={
            <div className="space-y-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
                {t("colophon.issueTag")}
              </p>
              <div className="border-t border-border/80 pt-3 space-y-1.5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {t("badge")}
                </p>
                <p className="font-editorial italic text-base leading-relaxed text-muted-foreground">
                  {data.cover.className} · {data.cover.academicYear}
                </p>
              </div>
            </div>
          }
        >
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-7 space-y-8">
              <EditorialTextReveal>
                <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-widest text-muted-foreground">
                  <span className="font-semibold text-blue-600 dark:text-blue-400 lg:hidden">
                    01
                  </span>
                  <span className="h-px w-8 bg-border lg:hidden" />
                  <span>{t("badge")}</span>
                </div>
              </EditorialTextReveal>

              {/* Display Lockup & Serif x Grotesque Pairing */}
              <EditorialTextReveal delay={0.06} className="space-y-3">
                <h1 className="font-editorial text-[clamp(2.35rem,5vw,4.75rem)] font-normal leading-[1.06] tracking-tight text-foreground break-words">
                  {mainDisplayTitle}
                </h1>
                <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.22em] text-muted-foreground">
                  {t("cover.subKicker")}
                </p>
              </EditorialTextReveal>

              {/* Editorial Spec Masthead Strip */}
              <EditorialTextReveal delay={0.12}>
                <dl className="flex flex-wrap gap-x-6 gap-y-3 border-y border-border py-3.5">
                  <div className="min-w-0">
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      {t("nameLabel")}
                    </dt>
                    <dd className="mt-1 font-display text-xs sm:text-sm font-semibold text-foreground break-words">
                      {data.cover.name}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      {t("classLabel")}
                    </dt>
                    <dd className="mt-1 font-display text-xs sm:text-sm font-semibold text-foreground break-words">
                      {data.cover.className}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      {t("semesterLabel")}
                    </dt>
                    <dd className="mt-1 font-display text-xs sm:text-sm font-semibold text-foreground break-words">
                      SMT 01
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      {t("academicYearLabel")}
                    </dt>
                    <dd className="mt-1 font-display text-xs sm:text-sm font-semibold text-foreground break-words">
                      {data.cover.academicYear}
                    </dd>
                  </div>
                </dl>
              </EditorialTextReveal>

              {/* Refined Editorial Pull Quote */}
              <EditorialTextReveal delay={0.18}>
                <blockquote className="border-l-2 border-blue-600 dark:border-blue-400 pl-4 font-editorial italic text-xl sm:text-2xl leading-relaxed text-foreground/85 break-words">
                  &ldquo;{t("cover.pullQuote")}&rdquo;
                </blockquote>
              </EditorialTextReveal>
            </div>

            {/* Curated Photo Plate (right-bleed only at xl >= 1280px) */}
            <div className="min-w-0 lg:col-span-5 xl:-mr-12">
              <EditorialMediaFrame
                enableParallax={Boolean(coverPhotoSrc)}
                className="aspect-[3/4] w-full border border-border xl:border-r-0 bg-card"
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
            </div>
          </div>
        </EditorialBand>

        {/* 02. REFLEKSI UMUM (Ruled Ledger + Pull-Out Marginalia + Proof Strip) */}
        <EditorialBand
          id="refleksi"
          number={t("sections.refleksiNumber")}
          isActive={activeSection === "refleksi"}
          contentClassName="pb-20 sm:pb-28"
          marginalia={(() => {
            const activeEntry =
              data.generalReflection[selectedReflectionIndex] ??
              data.generalReflection[0];
            const activeEntryText = activeEntry
              ? pickLocalized(activeEntry.content, locale).trim()
              : "";
            return (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="border border-blue-600/40 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-blue-600 dark:border-blue-400/40 dark:text-blue-400">
                      {t("sections.refAnchorA")}
                    </span>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      {t("sidenotes.archiveLabel")}
                    </p>
                  </div>
                  <p className="font-editorial italic text-base leading-relaxed text-muted-foreground">
                    {t("sidenotes.archiveText")}
                  </p>
                </div>

                <div className="border-t border-border/80 pt-4 space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
                    {t("sections.ledgerInspectLabel")} · 0
                    {selectedReflectionIndex + 1}
                  </p>
                  {activeEntry ? (
                    <>
                      <p className="font-display text-xs font-semibold text-foreground">
                        {pickLocalized(activeEntry.label, locale)}
                      </p>
                      <p
                        className={cn(
                          "text-xs leading-relaxed",
                          activeEntryText
                            ? "text-foreground/90"
                            : "italic text-muted-foreground/80"
                        )}
                      >
                        {activeEntryText || t("sections.refleksiPlaceholder")}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs italic text-muted-foreground">
                      {t("sections.ledgerEmptyHint")}
                    </p>
                  )}
                </div>
              </div>
            );
          })()}
        >
          <EditorialSectionHeader
            number={t("sections.refleksiNumber")}
            title={t("sections.refleksiTitle")}
            subtitle={t("sections.refleksiSubtitle")}
          />

          <EditorialStaggerGroup className="border-y border-border/80 divide-y divide-border/80">
            {data.generalReflection.map((entry, idx) => {
              const text = pickLocalized(entry.content, locale).trim();
              const isSelected = selectedReflectionIndex === idx;
              return (
                <EditorialStaggerItem key={entry.key}>
                  <button
                    type="button"
                    onClick={() => setSelectedReflectionIndex(idx)}
                    aria-pressed={isSelected}
                    className={cn(
                      "group flex w-full flex-col gap-3 py-5 sm:py-6 px-2 sm:px-3 text-left transition-colors sm:flex-row sm:items-start sm:justify-between sm:gap-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected ? "bg-secondary/40" : "hover:bg-secondary/20"
                    )}
                  >
                    <div className="flex items-start gap-4 sm:gap-6 min-w-0">
                      <span
                        className={cn(
                          "mt-0.5 shrink-0 font-mono text-xs tracking-widest",
                          isSelected
                            ? "font-semibold text-blue-600 dark:text-blue-400"
                            : "text-muted-foreground"
                        )}
                      >
                        0{idx + 1}
                      </span>
                      <div className="min-w-0 space-y-1.5">
                        <h3 className="font-display text-base sm:text-lg font-semibold text-foreground">
                          {pickLocalized(entry.label, locale)}
                        </h3>
                        <p
                          className={cn(
                            "text-sm sm:text-base leading-relaxed",
                            text
                              ? "text-foreground/90"
                              : "italic text-muted-foreground/75"
                          )}
                        >
                          {text || t("sections.refleksiPlaceholder")}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 pl-9 sm:pl-0 sm:pt-0.5">
                      {entry.key === "biggest-achievement" ? (
                        <span className="border border-blue-600/40 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-blue-600 dark:border-blue-400/40 dark:text-blue-400">
                          {t("sections.refAnchorA")}
                        </span>
                      ) : null}
                      <span
                        className={cn(
                          "border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                          text
                            ? "border-foreground/30 text-foreground"
                            : "border-border text-muted-foreground"
                        )}
                      >
                        {text
                          ? t("sections.statusFilled")
                          : t("sections.statusDraft")}
                      </span>
                    </div>
                  </button>
                </EditorialStaggerItem>
              );
            })}
          </EditorialStaggerGroup>

          {/* Proof Strip & Transition Buffer (02 -> 03) */}
          <div className="mt-12 sm:mt-16 border-t border-border/80 pt-6 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {t("sections.proofStripLabel")}
              </span>
              <span className="font-editorial italic text-sm text-muted-foreground">
                {t("sections.transitionColophon")}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {PROOF_STRIP_THUMBS.map((thumb) => (
                <div
                  key={thumb.src}
                  className="aspect-[4/3] overflow-hidden border border-border bg-card"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={safeMediaUrl(thumb.src)}
                    alt={thumb.alt}
                    loading="lazy"
                    className="h-full w-full object-cover contrast-[1.03] saturate-[0.92]"
                  />
                </div>
              ))}
            </div>
          </div>
        </EditorialBand>

        {/* 03. CAPAIAN KARAKTER (Typographic + 7-Video Editorial Gallery) */}
        <EditorialBand
          id="karakter"
          number={t("sections.karakterNumber")}
          isActive={activeSection === "karakter"}
          marginalia={
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="border border-blue-600/40 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-blue-600 dark:border-blue-400/40 dark:text-blue-400">
                  {t("sections.refAnchorB")}
                </span>
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {t("sidenotes.hydroLabel")}
                </p>
              </div>
              <p className="font-editorial italic text-base leading-relaxed text-muted-foreground">
                {t("sidenotes.hydroText")}
              </p>
            </div>
          }
        >
          <EditorialSectionHeader
            number={t("sections.karakterNumber")}
            title={t("sections.karakterTitle")}
            subtitle={t("sections.karakterSubtitle")}
          />

          <div className="space-y-12">
            <EditorialStaggerGroup className="space-y-8">
              <EditorialStaggerItem className="space-y-2">
                <span className="inline-block border border-blue-600/40 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-blue-600 dark:border-blue-400/40 dark:text-blue-400">
                  {t("sections.refAnchorB")}
                </span>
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
        </EditorialBand>

        {/* 04. TANTANGAN & PEMBELAJARAN */}
        <EditorialBand
          id="tantangan"
          number={t("sections.tantanganNumber")}
          isActive={activeSection === "tantangan"}
          marginalia={
            <>
              <p className="font-mono text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
                {t("sections.tantanganNumber")} · {t("nav.tantangan")}
              </p>
              <p className="font-editorial italic text-base leading-relaxed text-muted-foreground">
                {t("sections.tantanganSubtitle")}
              </p>
            </>
          }
        >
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
        </EditorialBand>

        {/* 05. PORTOFOLIO LOMBA & KOMPETENSI (Unified 14-Entry Archive) */}
        <EditorialBand
          id="lomba"
          number={t("sections.lombaNumber")}
          isActive={activeSection === "lomba"}
          marginalia={
            <>
              <p className="font-mono text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
                {t("sections.portfolioCountLabel", {
                  count: allPortfolioItems.length,
                })}
              </p>
              <p className="font-editorial italic text-base leading-relaxed text-muted-foreground">
                {t("sections.hoverToReveal")}
              </p>
            </>
          }
        >
          <EditorialSectionHeader
            number={t("sections.lombaNumber")}
            title={t("sections.lombaTitle")}
            subtitle={t("sections.lombaSubtitle")}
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
        </EditorialBand>

        {/* 06. KESAN & PESAN + PRINT-TO-ZINE COLOPHON */}
        <EditorialBand
          id="pesan"
          number={t("sections.pesanNumber")}
          isActive={activeSection === "pesan"}
          noBottomBorder
          marginalia={
            <div className="space-y-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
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
            </div>
          }
        >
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
        </EditorialBand>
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
