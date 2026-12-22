"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BookOpen,
  Code2,
  Compass,
  ExternalLink,
  Flame,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  PenTool,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";
import Particles from "@/components/particles";
import { usePortfolio } from "@/contexts/portfolio-context";
import { safeHexColor, safeHref, safeMediaUrl } from "@/lib/sanitize";
import dynamic from "next/dynamic";
import { DtpGallery } from "@/components/semester2/dtp-gallery";
import { InteractiveLetter } from "@/components/semester2/interactive-letter";

const CharacterChart = dynamic(
  () =>
    import("@/components/semester2/character-chart").then(
      (mod) => mod.CharacterChart
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] w-full rounded-2xl border border-border bg-card/40 animate-pulse" />
    ),
  }
);

function SectionHeader({
  title,
  subtitle,
  eyebrow,
}: {
  title: string;
  subtitle: string;
  eyebrow?: string;
}) {
  return (
    <div className="mb-8 sm:mb-10 text-center">
      {eyebrow ? (
        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium uppercase tracking-wider text-muted-foreground backdrop-blur-md">
          <Sparkles className="h-3 w-3 text-chart-1" />
          {eyebrow}
        </span>
      ) : null}
      <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground">
        {title}
      </h2>
      <p className="mx-auto mt-2.5 max-w-2xl text-sm sm:text-base text-muted-foreground">
        {subtitle}
      </p>
    </div>
  );
}

function getCompetitionIcon(icon: string) {
  switch (icon) {
    case "pen-nib":
      return PenTool;
    case "robot":
      return Sparkles;
    case "lightbulb":
      return Lightbulb;
    case "code":
      return Code2;
    default:
      return Trophy;
  }
}

export function Semester2View() {
  const { semester2, config } = usePortfolio();
  const t = useTranslations("Semester2");

  const allCategoryLabel = t("sections.allCategories");
  const [selectedCategory, setSelectedCategory] = useState<string>("__ALL__");

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(semester2.portofolioLomba.lombaList.map((item) => item.kategori))
    );
    return unique;
  }, [semester2.portofolioLomba.lombaList]);

  const filteredLomba = useMemo(() => {
    if (selectedCategory === "__ALL__") {
      return semester2.portofolioLomba.lombaList;
    }
    return semester2.portofolioLomba.lombaList.filter(
      (item) => item.kategori === selectedCategory
    );
  }, [selectedCategory, semester2.portofolioLomba.lombaList]);

  const navItems = [
    { id: "cover", label: t("nav.cover") },
    { id: "refleksi", label: t("nav.refleksi") },
    { id: "karakter", label: t("nav.karakter") },
    { id: "tantangan", label: t("nav.tantangan") },
    { id: "lomba", label: t("nav.lomba") },
    { id: "partisipasi", label: t("nav.partisipasi") },
    { id: "pesan", label: t("nav.pesan") },
  ];

  const characterDetailCards = [
    {
      key: "keagamaan",
      label: t("sections.keagamaan"),
      deskripsi: semester2.capaianKarakter.keagamaan.deskripsi,
      fotoPath: semester2.capaianKarakter.keagamaan.fotoPath,
      icon: Sparkles,
    },
    {
      key: "kebugaran",
      label: t("sections.kebugaran"),
      deskripsi: semester2.capaianKarakter.kebugaran.deskripsi,
      fotoPath: semester2.capaianKarakter.kebugaran.fotoPath,
      icon: Flame,
    },
    {
      key: "ketangguhan",
      label: t("sections.ketangguhan"),
      deskripsi: semester2.capaianKarakter.ketangguhan.deskripsi,
      fotoPath: semester2.capaianKarakter.ketangguhan.fotoPath,
      icon: ShieldCheck,
    },
  ].filter((item) => Boolean(item.deskripsi.trim() || item.fotoPath.trim()));

  const hasPraPkl = Boolean(
    semester2.partisipasi.praPkl.deskripsi.trim() ||
      semester2.partisipasi.praPkl.fotoPath.trim()
  );

  const semester1Href = safeHref(config.semester1Url);
  const hasSemester1Url = Boolean(config.semester1Url) && semester1Href !== "#";
  const coverPhotoSrc = safeMediaUrl(semester2.cover.fotoDiriPath);
  const praPklPhotoSrc = safeMediaUrl(semester2.partisipasi.praPkl.fotoPath);

  return (
    <div className="relative min-h-screen bg-background text-foreground pb-20">
      <Particles
        className="fixed inset-0 -z-10 pointer-events-none"
        quantity={45}
      />

      {/* Sticky Mini-Nav */}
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
            aria-label="Semester 2 sections"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="shrink-0 rounded-full bg-secondary/50 px-3 py-1 text-xs font-medium text-foreground/85 transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {hasSemester1Url ? (
            <a
              href={semester1Href}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <span>SMT 1</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-20 sm:space-y-28 px-4 pt-10 sm:px-6 sm:pt-14">
        {/* 1. HERO / COVER SEMESTER 2 */}
        <section id="cover" className="scroll-mt-32">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative overflow-hidden rounded-3xl border border-border bg-card/70 p-6 sm:p-10 backdrop-blur-md shadow-xl"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 -right-28 h-72 w-72 rounded-full bg-chart-1/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -left-28 h-72 w-72 rounded-full bg-chart-2/15 blur-3xl"
            />

            <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.3fr_0.9fr]">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/70 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-foreground">
                  <GraduationCap className="h-4 w-4 text-chart-1" />
                  <span>{t("badge")}</span>
                </div>

                <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold leading-tight tracking-tight text-foreground">
                  {semester2.cover.judulKreatif}
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-2xl border border-border bg-background/60 p-3.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      {semester2.cover.namaSiswa ? "Nama" : "Student"}
                    </p>
                    <p className="mt-1 font-display text-sm font-semibold text-foreground">
                      {semester2.cover.namaSiswa}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background/60 p-3.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      {t("nisLabel")}
                    </p>
                    <p className="mt-1 font-display text-sm font-semibold text-foreground">
                      {semester2.cover.nis}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background/60 p-3.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      {t("classLabel")}
                    </p>
                    <p className="mt-1 font-display text-sm font-semibold text-foreground">
                      {semester2.cover.kelas}
                    </p>
                  </div>
                </div>

                {/* SMT 1 -> SMT 2 Animated Progress Bar */}
                <div className="rounded-2xl border border-border bg-background/60 p-4">
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                    <span className="text-muted-foreground">
                      {t("progressLabel")}
                    </span>
                    <span className="font-display text-foreground">
                      SMT 1 → SMT 2
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                    <motion.div
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 1.1, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-chart-1 via-chart-4 to-chart-2"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {hasSemester1Url ? (
                    <a
                      href={semester1Href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition-transform hover:scale-[1.02]"
                    >
                      <span>{t("semester1External")}</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : null}
                  <a
                    href="#refleksi"
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
                  >
                    <span>{t("nav.refleksi")}</span>
                  </a>
                </div>
              </div>

              {/* Cosmic Profile Card */}
              <div className="mx-auto w-full max-w-sm">
                <div className="relative overflow-hidden rounded-3xl border border-border bg-background/60 p-3 shadow-lg">
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl bg-secondary/50">
                    {coverPhotoSrc ? (
                      <img
                        src={coverPhotoSrc}
                        alt={semester2.cover.namaSiswa}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 2. REFLEKSI UMUM */}
        <section id="refleksi" className="scroll-mt-32">
          <SectionHeader
            eyebrow={t("nav.refleksi")}
            title={t("sections.refleksiTitle")}
            subtitle={t("sections.refleksiSubtitle")}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card/70 p-6 backdrop-blur-md">
              <div className="mb-3 flex items-center gap-2.5 text-chart-1">
                <Compass className="h-5 w-5" />
                <h3 className="font-display text-sm sm:text-base font-semibold text-foreground">
                  {t("sections.beforeSmk")}
                </h3>
              </div>
              <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                {semester2.refleksiUmum.pemahamanDiriSebelumSMK}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card/70 p-6 backdrop-blur-md">
              <div className="mb-3 flex items-center gap-2.5 text-chart-4">
                <Target className="h-5 w-5" />
                <h3 className="font-display text-sm sm:text-base font-semibold text-foreground">
                  {t("sections.initialTarget")}
                </h3>
              </div>
              <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                {semester2.refleksiUmum.targetHarapanAwalKelasX}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card/70 p-6 backdrop-blur-md">
              <div className="mb-3 flex items-center gap-2.5 text-chart-2">
                <Award className="h-5 w-5" />
                <h3 className="font-display text-sm sm:text-base font-semibold text-foreground">
                  {t("sections.highestGrade")}
                </h3>
              </div>
              <p className="text-sm sm:text-base font-medium leading-relaxed text-foreground">
                {semester2.refleksiUmum.nilaiTerbesarSatuSemester}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card/70 p-6 backdrop-blur-md">
              <div className="mb-3 flex items-center gap-2.5 text-chart-3">
                <TrendingUp className="h-5 w-5" />
                <h3 className="font-display text-sm sm:text-base font-semibold text-foreground">
                  {t("sections.nextFocus")}
                </h3>
              </div>
              <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                {semester2.refleksiUmum.fokusPerbaikanSemesterBerikutnya}
              </p>
            </div>
          </div>

          {semester2.refleksiUmum.galleryImages.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {semester2.refleksiUmum.galleryImages.map((imgSrc, idx) => {
                const safeImg = safeMediaUrl(imgSrc);
                if (!safeImg) return null;
                return (
                  <div
                    key={`${imgSrc}-${idx}`}
                    className="overflow-hidden rounded-2xl border border-border bg-card/70 backdrop-blur-md"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-secondary/40">
                      <img
                        src={safeImg}
                        alt={`${t("sections.refleksiTitle")} ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </section>

        {/* 3. CAPAIAN KARAKTER */}
        <section id="karakter" className="scroll-mt-32 space-y-6">
          <SectionHeader
            eyebrow={t("nav.karakter")}
            title={t("sections.karakterTitle")}
            subtitle={t("sections.karakterSubtitle")}
          />

          <CharacterChart
            data={semester2.perbandinganKarakter}
            semester1Label={t("sections.semester1")}
            semester2Label={t("sections.semester2")}
            title={t("sections.chartTitle")}
          />

          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {semester2.perbandinganKarakter.map((item, idx) => {
              const delta = item.semester2 - item.semester1;
              return (
                <div
                  key={`${item.aspek}-${idx}`}
                  className="rounded-2xl border border-border bg-card/70 p-4 sm:p-5 backdrop-blur-md"
                >
                  <p className="text-xs font-medium text-muted-foreground">
                    {item.aspek}
                  </p>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <span className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                      {item.semester2}
                    </span>
                    <span className="rounded-full bg-chart-2/15 px-2 py-0.5 text-xs font-semibold text-chart-2">
                      {delta >= 0 ? `+${delta}` : delta}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {t("sections.semester1")}: {item.semester1}
                  </p>
                </div>
              );
            })}

            {/* 7th Score Card: Lari Ritmik */}
            {semester2.capaianKarakter.kebugaran.lariRitmik ? (
              <div className="rounded-2xl border border-chart-2/40 bg-card/70 p-4 sm:p-5 backdrop-blur-md">
                <p className="text-xs font-medium text-muted-foreground">
                  {t("sections.lariRitmik")}
                </p>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="font-display text-xl sm:text-2xl font-bold text-chart-2">
                    {semester2.capaianKarakter.kebugaran.lariRitmik}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {t("sections.kebugaran")}
                </p>
              </div>
            ) : null}
          </div>

          {characterDetailCards.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-3">
              {characterDetailCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.key}
                    className="overflow-hidden rounded-2xl border border-border bg-card/70 p-5 backdrop-blur-md"
                  >
                    <div className="mb-3 flex items-center gap-2 text-chart-1">
                      <Icon className="h-4 w-4" />
                      <h3 className="font-display text-sm font-semibold text-foreground">
                        {card.label}
                      </h3>
                    </div>
                    {card.deskripsi ? (
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {card.deskripsi}
                      </p>
                    ) : null}
                    {safeMediaUrl(card.fotoPath) ? (
                      <div className="mt-4 overflow-hidden rounded-xl border border-border bg-secondary/40">
                        <img
                          src={safeMediaUrl(card.fotoPath)}
                          alt={card.label}
                          loading="lazy"
                          className="h-44 w-full object-cover"
                        />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : null}
        </section>

        {/* 4. TANTANGAN & PEMBELAJARAN */}
        <section id="tantangan" className="scroll-mt-32 space-y-8">
          <SectionHeader
            eyebrow={t("nav.tantangan")}
            title={t("sections.tantanganTitle")}
            subtitle={t("sections.tantanganSubtitle")}
          />

          <div className="rounded-2xl border border-border bg-card/75 p-6 sm:p-7 backdrop-blur-md">
            <div className="flex items-start gap-3">
              <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-chart-1" />
              <p className="text-sm sm:text-base leading-relaxed text-foreground/90">
                {semester2.tantanganPembelajaran.ringkasanPembelajaranSetahun}
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-display text-lg sm:text-xl font-semibold text-foreground">
              {t("sections.challengesHeading")}
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {semester2.tantanganPembelajaran.tantanganList.map(
                (item, idx) => (
                  <div
                    key={`${item.tantangan}-${idx}`}
                    className="rounded-2xl border border-border bg-card/70 p-5 sm:p-6 backdrop-blur-md"
                  >
                    <h4 className="font-display text-base font-semibold text-foreground">
                      {item.tantangan}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.deskripsi}
                    </p>
                    <div className="mt-4 rounded-xl border border-chart-2/30 bg-chart-2/10 p-3.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-chart-2">
                        {t("sections.solutionLabel")}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                        {item.solusi}
                      </p>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-display text-lg sm:text-xl font-semibold text-foreground">
              {t("sections.skillsHeading")}
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {semester2.tantanganPembelajaran.skillsDipelajari.map(
                (skill, idx) => (
                  <div
                    key={`${skill.namaSkill}-${idx}`}
                    className="rounded-2xl border border-border bg-card/70 p-5 sm:p-6 backdrop-blur-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-display text-base font-semibold text-foreground">
                          {skill.namaSkill}
                        </h4>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {skill.deskripsi}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-chart-1/15 px-2.5 py-1 font-display text-xs font-bold text-chart-1">
                        {skill.persentase}%
                      </span>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${skill.persentase}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-chart-1 to-chart-2"
                      />
                    </div>

                    <p className="mt-3 text-xs font-medium text-foreground/80">
                      {skill.project}
                    </p>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-muted-foreground">
                      {skill.alasan}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        {/* 5. PORTOFOLIO LOMBA */}
        <section id="lomba" className="scroll-mt-32 space-y-6">
          <SectionHeader
            eyebrow={t("nav.lomba")}
            title={t("sections.lombaTitle")}
            subtitle={t("sections.lombaSubtitle")}
          />

          {/* Stats Bar */}
          <div className="grid grid-cols-2 gap-4 sm:max-w-md mx-auto">
            <div className="rounded-2xl border border-border bg-card/70 p-4 text-center backdrop-blur-md">
              <p className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                {semester2.portofolioLomba.lombaList.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("sections.totalCompetitions")}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card/70 p-4 text-center backdrop-blur-md">
              <p className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                {categories.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("sections.categoriesCount")}
              </p>
            </div>
          </div>

          {/* Interactive Category Filter */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("__ALL__")}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === "__ALL__"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card/70 text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {allCategoryLabel}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card/70 text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Competition Grid */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredLomba.map((lomba, idx) => {
              const Icon = getCompetitionIcon(lomba.icon);
              const lombaImg = safeMediaUrl(lomba.gambarPath);
              const lombaColor = safeHexColor(lomba.warna);
              const lombaHref = safeHref(lomba.link);
              const hasLombaLink = Boolean(lomba.link) && lombaHref !== "#";
              return (
                <div
                  key={`${lomba.namaLomba}-${idx}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card/70 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-secondary/40">
                    {lombaImg ? (
                      <img
                        src={lombaImg}
                        alt={lomba.namaLomba}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          borderColor: `${lombaColor}55`,
                          backgroundColor: `${lombaColor}18`,
                          color: lombaColor,
                        }}
                      >
                        <Icon className="h-3 w-3" />
                        <span>{lomba.kategori}</span>
                      </span>
                      <h3 className="mt-3 font-display text-sm sm:text-base font-semibold leading-snug text-foreground">
                        {lomba.namaLomba}
                      </h3>
                    </div>

                    {hasLombaLink ? (
                      <div className="mt-4 pt-3 border-t border-border/60">
                        <a
                          href={lombaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-chart-1 hover:underline"
                        >
                          <span>{t("sections.viewWork")}</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. PARTISIPASI & GALERI DTP */}
        <section id="partisipasi" className="scroll-mt-32 space-y-8">
          <SectionHeader
            eyebrow={t("nav.partisipasi")}
            title={t("sections.partisipasiTitle")}
            subtitle={t("sections.partisipasiSubtitle")}
          />

          <div className="space-y-4">
            {semester2.partisipasi.kegiatanAkademikList.map((kegiatan, idx) => {
              const kegiatanImg = safeMediaUrl(kegiatan.gambarPath);
              return (
                <div
                  key={`${kegiatan.namaKegiatan}-${idx}`}
                  className="grid items-center gap-6 overflow-hidden rounded-3xl border border-border bg-card/75 p-5 sm:p-6 backdrop-blur-md md:grid-cols-[0.9fr_1.3fr]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-secondary/40">
                    {kegiatanImg ? (
                      <img
                        src={kegiatanImg}
                        alt={kegiatan.namaKegiatan}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="space-y-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-chart-2/15 px-3 py-1 text-xs font-semibold text-chart-2">
                      <Award className="h-3.5 w-3.5" />
                      <span>{kegiatan.status}</span>
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                      {kegiatan.namaKegiatan}
                    </h3>
                    <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                      {kegiatan.deskripsi}
                    </p>
                  </div>
                </div>
              );
            })}

            {hasPraPkl ? (
              <div className="rounded-3xl border border-border bg-card/75 p-6 backdrop-blur-md">
                <div className="mb-3 flex items-center gap-2 text-chart-1">
                  <HeartHandshake className="h-5 w-5" />
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {t("sections.praPklTitle")}
                  </h3>
                </div>
                {semester2.partisipasi.praPkl.deskripsi ? (
                  <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                    {semester2.partisipasi.praPkl.deskripsi}
                  </p>
                ) : null}
                {praPklPhotoSrc ? (
                  <div className="mt-4 overflow-hidden rounded-2xl border border-border">
                    <img
                      src={praPklPhotoSrc}
                      alt={t("sections.praPklTitle")}
                      loading="lazy"
                      className="max-h-96 w-full object-cover"
                    />
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          <DtpGallery
            items={semester2.dtpGallery}
            title={t("sections.dtpGalleryTitle")}
          />
        </section>

        {/* 7. KESAN & PESAN */}
        <section id="pesan" className="scroll-mt-32">
          <SectionHeader
            eyebrow={t("nav.pesan")}
            title={t("sections.pesanTitle")}
            subtitle={t("sections.pesanSubtitle")}
          />

          <InteractiveLetter
            message={semester2.kesanPesan.pesanUntukOrangTua}
            parentPhotoPath={semester2.kesanPesan.fotoBersamaOrangTuaPath}
            incomingTitle={t("sections.incomingTitle")}
            incomingFrom={t("sections.incomingFrom")}
            openLabel={t("sections.openMessage")}
            closeLabel={t("sections.closeMessage")}
            avatarSrc={semester2.cover.fotoDiriPath}
          />
        </section>
      </main>
    </div>
  );
}
