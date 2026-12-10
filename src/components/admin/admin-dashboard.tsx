"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Check,
  Cpu,
  ExternalLink,
  FolderKanban,
  Globe,
  Inbox,
  LogOut,
  Mail,
  MailOpen,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  User,
} from "lucide-react";
import {
  deleteExperience,
  deleteMessage,
  deleteProject,
  deleteSkill,
  markMessageRead,
  saveSemester2Section,
  saveSiteConfig,
  signOutAdmin,
  syncGithubProjects,
  upsertExperience,
  upsertProject,
  upsertSkill,
} from "@/app/admin/actions";
import {
  BilingualArrayField,
  BilingualField,
} from "@/components/admin/bilingual-field";
import { MediaUploader } from "@/components/admin/media-uploader";
import {
  createSupabaseBrowserClient,
  isSupabasePublicConfigured,
} from "@/lib/supabase/client";
import type {
  ContactMessageRecord,
  ExperienceRaw,
  ProjectRaw,
  RawPortfolioData,
  Semester2DataRaw,
  SiteConfigRaw,
  SkillRaw,
} from "@/types/portfolio";

type AdminTab =
  | "profile"
  | "skills"
  | "experiences"
  | "projects"
  | "semester2"
  | "inbox";

type Semester2SubSection =
  | "cover"
  | "refleksi_umum"
  | "capaian_karakter"
  | "kesan_pesan";

interface AdminDashboardProps {
  initialData: RawPortfolioData;
  initialMessages: ContactMessageRecord[];
  adminEmail: string;
}

const inputClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-sky-500 focus:outline-none";

const labelClass =
  "mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400";

const cardClass =
  "space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 sm:p-6";

export function AdminDashboard({
  initialData,
  initialMessages,
  adminEmail,
}: AdminDashboardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [activeTab, setActiveTab] = useState<AdminTab>("profile");
  const [semester2Sub, setSemester2Sub] =
    useState<Semester2SubSection>("cover");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [config, setConfig] = useState<SiteConfigRaw>(initialData.config);
  const [skills, setSkills] = useState<SkillRaw[]>(initialData.skills);
  const [editingSkill, setEditingSkill] = useState<SkillRaw | null>(
    initialData.skills[0] ?? null
  );

  const [experiences, setExperiences] = useState<ExperienceRaw[]>(
    initialData.experiences
  );
  const [editingExp, setEditingExp] = useState<ExperienceRaw | null>(
    initialData.experiences[0] ?? null
  );

  const [projects, setProjects] = useState<ProjectRaw[]>(initialData.projects);
  const [editingProject, setEditingProject] = useState<ProjectRaw | null>(
    initialData.projects[0] ?? null
  );

  const [semester2, setSemester2] = useState<Semester2DataRaw>(
    initialData.semester2
  );
  const [messages, setMessages] =
    useState<ContactMessageRecord[]>(initialMessages);

  function notify(type: "success" | "error", text: string) {
    setStatusMessage({ type, text });
    if (type === "success") {
      setTimeout(() => setStatusMessage(null), 3500);
    }
  }

  function runAction(fn: () => Promise<unknown>, successText: string) {
    startTransition(async () => {
      try {
        await fn();
        notify("success", successText);
        router.refresh();
      } catch (err) {
        notify(
          "error",
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat menyimpan data."
        );
      }
    });
  }

  async function handleSignOut() {
    if (isSupabasePublicConfigured()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    }
    await signOutAdmin().catch(() => {});
    window.location.assign("/admin/login");
  }

  const unreadCount = messages.filter((m) => !m.isRead).length;

  const navItems: Array<{
    id: AdminTab;
    num: string;
    label: string;
    description: string;
    icon: React.ReactNode;
    count?: number;
    badge?: number;
  }> = [
    {
      id: "profile",
      num: "01",
      label: "Profil & Kontak",
      description:
        "Atur identitas Hero, tautan media sosial, serta judul dan deskripsi SEO situs.",
      icon: <User className="h-4 w-4" />,
    },
    {
      id: "skills",
      num: "02",
      label: "Skill Keyboard 3D",
      description:
        "Kelola tombol skill pada keyboard 3D interaktif beserta warna, ikon, dan shortcut.",
      icon: <Cpu className="h-4 w-4" />,
      count: skills.length,
    },
    {
      id: "experiences",
      num: "03",
      label: "Pengalaman & Sertifikat",
      description:
        "Tambahkan atau perbarui riwayat pelatihan, kompetisi, organisasi, dan sertifikat.",
      icon: <Award className="h-4 w-4" />,
      count: experiences.length,
    },
    {
      id: "projects",
      num: "04",
      label: "Proyek Portofolio",
      description:
        "Kelola daftar proyek unggulan, ringkasan fitur, gambar sampul, dan stack teknologi.",
      icon: <FolderKanban className="h-4 w-4" />,
      count: projects.length,
    },
    {
      id: "semester2",
      num: "05",
      label: "Refleksi Semester 2",
      description:
        "Perbarui konten identitas, refleksi umum, capaian karakter, dan pesan Semester 2.",
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: "inbox",
      num: "06",
      label: "Kotak Masuk",
      description:
        "Baca dan kelola pesan yang dikirim pengunjung melalui formulir kontak publik.",
      icon: <Inbox className="h-4 w-4" />,
      badge: unreadCount,
    },
  ];

  const activeMeta = navItems.find((n) => n.id === activeTab) ?? navItems[0];

  const createEmptySkill = (): SkillRaw => ({
    id: "",
    slug: "",
    label: "",
    shortDescription: { id: "", en: "" },
    color: "#38bdf8",
    keyboardColor: "#38bdf8",
    icon: "/assets/keyboard/logos/react.svg",
    keyboardIcon: "/assets/keyboard/logos/react.svg",
    shortcut: "",
    sortOrder: skills.length + 1,
  });

  const createEmptyExperience = (): ExperienceRaw => ({
    id: "",
    title: { id: "", en: "" },
    company: { id: "", en: "" },
    periods: [{ start: "2026", end: "Sekarang" }],
    description: { id: [], en: [] },
    skillSlugs: [],
    credentialUrl: "",
    sortOrder: experiences.length + 1,
  });

  const createEmptyProject = (): ProjectRaw => ({
    id: "",
    slug: "",
    title: "",
    subtitle: { id: "", en: "" },
    category: { id: "Web Development", en: "Web Development" },
    year: "2026",
    role: { id: "", en: "" },
    summary: { id: "", en: "" },
    details: { id: [], en: [] },
    coverImage: "/assets/profile.png",
    galleryImages: [],
    liveUrl: "",
    githubUrl: "",
    frontendSkills: [],
    backendSkills: [],
    isPublished: true,
    sortOrder: projects.length + 1,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Header Bar */}
      <header className="mb-6 flex flex-col gap-4 border-b border-zinc-800 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Panel Admin Portofolio
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Masuk sebagai <span className="text-zinc-200">{adminEmail}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
            <Globe className="h-3.5 w-3.5" />
            Terjemahan Bahasa Inggris diperbarui otomatis saat dipublikasikan
          </span>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Lihat Web Publik ↗
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </header>

      {/* Status Notification */}
      {statusMessage && (
        <div
          className={`mb-6 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            statusMessage.type === "success"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-red-500/40 bg-red-500/10 text-red-200"
          }`}
        >
          {statusMessage.type === "success" && <Check className="h-4 w-4" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Sidebar + Main Workspace */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Left Sidebar */}
        <aside className="w-full shrink-0 lg:w-64">
          <nav className="flex flex-row gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition lg:w-full ${
                    isActive
                      ? "border-sky-500/60 bg-sky-500/15 text-white shadow-sm"
                      : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-200"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`font-mono text-[10px] ${
                        isActive ? "text-sky-400" : "text-zinc-500"
                      }`}
                    >
                      {item.num}
                    </span>
                    <span className={isActive ? "text-sky-400" : "text-zinc-400"}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>

                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="rounded-full bg-sky-500 px-2 py-0.5 text-[10px] font-bold text-zinc-950">
                      {item.badge}
                    </span>
                  )}
                  {typeof item.count === "number" && (
                    <span className="rounded-md bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 flex-1 space-y-6">
          {/* Section Title Bar */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 px-5 py-4">
            <h2 className="text-lg font-bold text-white">{activeMeta.label}</h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              {activeMeta.description}
            </p>
          </div>

          {/* 1. PROFIL & KONTAK */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div className={cardClass}>
                <h3 className="text-sm font-semibold text-white">
                  Identitas Utama
                </h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>Nama Lengkap</label>
                    <input
                      type="text"
                      value={config.author}
                      onChange={(e) =>
                        setConfig({ ...config, author: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Nama Depan (Hero)</label>
                    <input
                      type="text"
                      value={config.authorFirstName}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          authorFirstName: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Nama Belakang (Hero)</label>
                    <input
                      type="text"
                      value={config.authorLastName}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          authorLastName: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
                <BilingualField
                  label="Tagline / Peran Singkat"
                  value={config.tagline}
                  onChange={(tagline) => setConfig({ ...config, tagline })}
                />
              </div>

              <div className={cardClass}>
                <h3 className="text-sm font-semibold text-white">
                  Tautan &amp; Media Sosial
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Email Publik</label>
                    <input
                      type="email"
                      value={config.email}
                      onChange={(e) =>
                        setConfig({ ...config, email: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>URL Situs Publik</label>
                    <input
                      type="url"
                      value={config.siteUrl}
                      onChange={(e) =>
                        setConfig({ ...config, siteUrl: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Tautan Refleksi Semester 1 (Eksternal)
                    </label>
                    <input
                      type="url"
                      value={config.semester1Url}
                      onChange={(e) =>
                        setConfig({ ...config, semester1Url: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Tautan CV / Resume (Opsional)
                    </label>
                    <input
                      type="text"
                      value={config.resumeUrl}
                      onChange={(e) =>
                        setConfig({ ...config, resumeUrl: e.target.value })
                      }
                      placeholder="Kosongkan jika tidak ditampilkan"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>URL GitHub</label>
                    <input
                      type="url"
                      value={config.social.github}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          social: { ...config.social, github: e.target.value },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>URL LinkedIn</label>
                    <input
                      type="url"
                      value={config.social.linkedin}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          social: { ...config.social, linkedin: e.target.value },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>URL Instagram</label>
                    <input
                      type="url"
                      value={config.social.instagram}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          social: {
                            ...config.social,
                            instagram: e.target.value,
                          },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>URL WhatsApp</label>
                    <input
                      type="url"
                      value={config.social.whatsapp}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          social: { ...config.social, whatsapp: e.target.value },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className={cardClass}>
                <h3 className="text-sm font-semibold text-white">
                  SEO &amp; Deskripsi
                </h3>
                <BilingualField
                  label="Judul Situs (Tab Browser)"
                  value={config.title}
                  onChange={(title) => setConfig({ ...config, title })}
                />
                <BilingualField
                  label="Deskripsi Singkat"
                  multiline
                  rows={2}
                  value={config.descriptionShort}
                  onChange={(descriptionShort) =>
                    setConfig({ ...config, descriptionShort })
                  }
                />
                <BilingualField
                  label="Deskripsi Lengkap (SEO)"
                  multiline
                  rows={3}
                  value={config.descriptionLong}
                  onChange={(descriptionLong) =>
                    setConfig({ ...config, descriptionLong })
                  }
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    runAction(
                      () => saveSiteConfig(config),
                      "Profil & kontak berhasil disimpan dan diterjemahkan."
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-sky-400 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {isPending ? "Menyimpan..." : "Simpan & Publikasikan"}
                </button>
              </div>
            </div>
          )}

          {/* 2. SKILL KEYBOARD 3D */}
          {activeTab === "skills" && (
            <div className="grid gap-6 xl:grid-cols-12">
              {/* List */}
              <div className="space-y-3 xl:col-span-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-400">
                    Daftar Skill ({skills.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingSkill(createEmptySkill())}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Skill
                  </button>
                </div>

                <div className="max-h-[640px] space-y-2 overflow-y-auto pr-1">
                  {skills.map((skill) => {
                    const selected = editingSkill?.slug === skill.slug;
                    return (
                      <div
                        key={skill.id || skill.slug}
                        className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                          selected
                            ? "border-sky-500/60 bg-sky-500/10"
                            : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-700"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setEditingSkill(skill)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/20"
                            style={{ backgroundColor: skill.color }}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                              {skill.label}
                            </p>
                            <p className="truncate font-mono text-[11px] text-zinc-400">
                              {skill.slug} · urutan {skill.sortOrder}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            runAction(async () => {
                              const targetId = skill.id || skill.slug;
                              await deleteSkill(targetId);
                              setSkills((prev) =>
                                prev.filter(
                                  (item) => (item.id || item.slug) !== targetId
                                )
                              );
                              if (
                                (editingSkill?.id || editingSkill?.slug) ===
                                targetId
                              ) {
                                setEditingSkill(null);
                              }
                            }, "Skill berhasil dihapus.")
                          }
                          aria-label={`Hapus ${skill.label}`}
                          className="rounded-lg border border-red-500/30 p-1.5 text-red-300 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Form */}
              <div className="xl:col-span-7">
                {editingSkill ? (
                  <div className={cardClass}>
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                      <h3 className="text-sm font-semibold text-white">
                        {editingSkill.id
                          ? `Ubah Skill: ${editingSkill.label}`
                          : "Tambah Skill Baru"}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingSkill(createEmptySkill())}
                        className="text-xs text-zinc-400 hover:text-white"
                      >
                        Batal / Baru
                      </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className={labelClass}>Slug (Unik)</label>
                        <input
                          type="text"
                          value={editingSkill.slug}
                          placeholder="python"
                          onChange={(e) =>
                            setEditingSkill({
                              ...editingSkill,
                              slug: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Nama Tampilan</label>
                        <input
                          type="text"
                          value={editingSkill.label}
                          placeholder="Python"
                          onChange={(e) =>
                            setEditingSkill({
                              ...editingSkill,
                              label: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Urutan</label>
                        <input
                          type="number"
                          value={editingSkill.sortOrder}
                          onChange={(e) =>
                            setEditingSkill({
                              ...editingSkill,
                              sortOrder: Number(e.target.value),
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <BilingualField
                      label="Deskripsi Tombol Keycap"
                      multiline
                      rows={2}
                      value={editingSkill.shortDescription}
                      onChange={(shortDescription) =>
                        setEditingSkill({
                          ...editingSkill,
                          shortDescription,
                        })
                      }
                    />

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className={labelClass}>Warna Aksen (Hex)</label>
                        <input
                          type="text"
                          value={editingSkill.color}
                          onChange={(e) =>
                            setEditingSkill({
                              ...editingSkill,
                              color: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Warna Keycap 3D (Hex)
                        </label>
                        <input
                          type="text"
                          value={editingSkill.keyboardColor}
                          onChange={(e) =>
                            setEditingSkill({
                              ...editingSkill,
                              keyboardColor: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Shortcut Keyboard (Opsional)
                        </label>
                        <input
                          type="text"
                          placeholder="KeyP"
                          value={editingSkill.shortcut}
                          onChange={(e) =>
                            setEditingSkill({
                              ...editingSkill,
                              shortcut: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <MediaUploader
                      label="Ikon SVG / Logo"
                      folder="skills"
                      value={editingSkill.icon}
                      onChange={(url) =>
                        setEditingSkill({
                          ...editingSkill,
                          icon: url,
                          keyboardIcon: url,
                        })
                      }
                    />

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingSkill(createEmptySkill())}
                        className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
                      >
                        Batal / Baru
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          runAction(async () => {
                            await upsertSkill(editingSkill);
                            setSkills((prev) => {
                              const exists = prev.some(
                                (s) => s.slug === editingSkill.slug
                              );
                              if (exists) {
                                return prev.map((s) =>
                                  s.slug === editingSkill.slug
                                    ? editingSkill
                                    : s
                                );
                              }
                              return [...prev, editingSkill];
                            });
                          }, "Skill berhasil disimpan dan diterjemahkan.")
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-sky-400 disabled:opacity-50"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {isPending ? "Menyimpan..." : "Simpan & Publikasikan"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={cardClass}>
                    <p className="text-sm text-zinc-400">
                      Pilih salah satu skill di sebelah kiri atau klik{" "}
                      <strong>Tambah Skill</strong>.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. PENGALAMAN & SERTIFIKAT */}
          {activeTab === "experiences" && (
            <div className="grid gap-6 xl:grid-cols-12">
              {/* List */}
              <div className="space-y-3 xl:col-span-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-400">
                    Daftar Pengalaman ({experiences.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingExp(createEmptyExperience())}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Pengalaman
                  </button>
                </div>

                <div className="max-h-[680px] space-y-2 overflow-y-auto pr-1">
                  {experiences.map((exp, idx) => {
                    const selected = editingExp?.id === exp.id && exp.id !== "";
                    return (
                      <div
                        key={exp.id || idx}
                        className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                          selected
                            ? "border-sky-500/60 bg-sky-500/10"
                            : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-700"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setEditingExp(exp)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="truncate text-sm font-semibold text-white">
                            {exp.title.id}
                          </p>
                          <p className="truncate text-xs text-zinc-400">
                            {exp.company.id} · {exp.periods[0]?.start} –{" "}
                            {exp.periods[0]?.end}
                          </p>
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            runAction(async () => {
                              await deleteExperience(exp.id);
                              setExperiences((prev) =>
                                prev.filter((item) => item.id !== exp.id)
                              );
                              if (editingExp?.id === exp.id) {
                                setEditingExp(null);
                              }
                            }, "Pengalaman berhasil dihapus.")
                          }
                          aria-label={`Hapus ${exp.title.id}`}
                          className="rounded-lg border border-red-500/30 p-1.5 text-red-300 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Form */}
              <div className="xl:col-span-7">
                {editingExp ? (
                  <div className={cardClass}>
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                      <h3 className="text-sm font-semibold text-white">
                        {editingExp.id
                          ? `Ubah Pengalaman: ${editingExp.title.id}`
                          : "Tambah Pengalaman Baru"}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingExp(createEmptyExperience())}
                        className="text-xs text-zinc-400 hover:text-white"
                      >
                        Batal / Baru
                      </button>
                    </div>

                    <BilingualField
                      label="Jabatan / Nama Pelatihan / Kompetisi"
                      value={editingExp.title}
                      onChange={(title) =>
                        setEditingExp({ ...editingExp, title })
                      }
                    />
                    <BilingualField
                      label="Instansi / Penyelenggara"
                      value={editingExp.company}
                      onChange={(company) =>
                        setEditingExp({ ...editingExp, company })
                      }
                    />
                    <BilingualArrayField
                      label="Poin Pencapaian & Deskripsi"
                      value={editingExp.description}
                      onChange={(description) =>
                        setEditingExp({ ...editingExp, description })
                      }
                    />

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className={labelClass}>Tahun Mulai</label>
                        <input
                          type="text"
                          value={editingExp.periods[0]?.start ?? ""}
                          onChange={(e) =>
                            setEditingExp({
                              ...editingExp,
                              periods: [
                                {
                                  start: e.target.value,
                                  end: editingExp.periods[0]?.end ?? "Sekarang",
                                },
                              ],
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Tahun Selesai</label>
                        <input
                          type="text"
                          value={editingExp.periods[0]?.end ?? ""}
                          onChange={(e) =>
                            setEditingExp({
                              ...editingExp,
                              periods: [
                                {
                                  start: editingExp.periods[0]?.start ?? "2026",
                                  end: e.target.value,
                                },
                              ],
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Slug Skill (pisahkan koma)
                        </label>
                        <input
                          type="text"
                          value={editingExp.skillSlugs.join(", ")}
                          onChange={(e) =>
                            setEditingExp({
                              ...editingExp,
                              skillSlugs: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <MediaUploader
                      label="Sertifikat / Kredensial (PDF atau Gambar, Opsional)"
                      folder="certificates"
                      accept="application/pdf,image/*,.pdf"
                      value={editingExp.credentialUrl ?? ""}
                      onChange={(credentialUrl) =>
                        setEditingExp({ ...editingExp, credentialUrl })
                      }
                    />

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingExp(createEmptyExperience())}
                        className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
                      >
                        Batal / Baru
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          runAction(async () => {
                            await upsertExperience(editingExp);
                          }, "Pengalaman berhasil disimpan dan diterjemahkan.")
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-sky-400 disabled:opacity-50"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {isPending ? "Menyimpan..." : "Simpan & Publikasikan"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={cardClass}>
                    <p className="text-sm text-zinc-400">
                      Pilih pengalaman di sebelah kiri atau klik{" "}
                      <strong>Tambah Pengalaman</strong>.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4. PROYEK PORTOFOLIO */}
          {activeTab === "projects" && (
            <div className="grid gap-6 xl:grid-cols-12">
              {/* List */}
              <div className="space-y-3 xl:col-span-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-400">
                    Daftar Proyek ({projects.length})
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          try {
                            const res = await syncGithubProjects();
                            if (res.drafts.length > 0) {
                              setProjects((prev) => [...prev, ...res.drafts]);
                            }
                            notify(
                              "success",
                              res.importedCount > 0
                                ? `${res.importedCount} repositori baru diimpor sebagai Draft.`
                                : "Semua repositori GitHub sudah tersinkron."
                            );
                            router.refresh();
                          } catch (err) {
                            notify(
                              "error",
                              err instanceof Error
                                ? err.message
                                : "Gagal menyinkronkan repositori GitHub."
                            );
                          }
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700 disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isPending ? "animate-spin" : ""}`} />
                      Sinkronkan dari GitHub
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProject(createEmptyProject())}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Proyek
                    </button>
                  </div>
                </div>

                <div className="max-h-[680px] space-y-2 overflow-y-auto pr-1">
                  {projects.map((project) => {
                    const selected = editingProject?.slug === project.slug;
                    const isPublished = project.isPublished !== false;
                    return (
                      <div
                        key={project.id || project.slug}
                        className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                          selected
                            ? "border-sky-500/60 bg-sky-500/10"
                            : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-700"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setEditingProject(project)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold text-white">
                              {project.title}
                            </p>
                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                isPublished
                                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                                  : "border-amber-500/40 bg-amber-500/10 text-amber-300"
                              }`}
                            >
                              {isPublished ? "Publik" : "Draft"}
                            </span>
                          </div>
                          <p className="truncate text-xs text-zinc-400">
                            {project.category.id} · {project.year}
                          </p>
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            runAction(async () => {
                              const targetId = project.id || project.slug;
                              await deleteProject(targetId);
                              setProjects((prev) =>
                                prev.filter(
                                  (item) => (item.id || item.slug) !== targetId
                                )
                              );
                              if (
                                (editingProject?.id || editingProject?.slug) ===
                                targetId
                              ) {
                                setEditingProject(null);
                              }
                            }, "Proyek berhasil dihapus.")
                          }
                          aria-label={`Hapus ${project.title}`}
                          className="rounded-lg border border-red-500/30 p-1.5 text-red-300 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Form */}
              <div className="xl:col-span-7">
                {editingProject ? (
                  <div className={cardClass}>
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                      <h3 className="text-sm font-semibold text-white">
                        {editingProject.id
                          ? `Ubah Proyek: ${editingProject.title}`
                          : "Tambah Proyek Baru"}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingProject(createEmptyProject())}
                        className="text-xs text-zinc-400 hover:text-white"
                      >
                        Batal / Baru
                      </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className={labelClass}>Slug (Unik)</label>
                        <input
                          type="text"
                          value={editingProject.slug}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              slug: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Judul Proyek</label>
                        <input
                          type="text"
                          value={editingProject.title}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              title: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Tahun</label>
                        <input
                          type="text"
                          value={editingProject.year}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              year: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <BilingualField
                      label="Subjudul"
                      value={editingProject.subtitle}
                      onChange={(subtitle) =>
                        setEditingProject({ ...editingProject, subtitle })
                      }
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <BilingualField
                        label="Kategori"
                        value={editingProject.category}
                        onChange={(category) =>
                          setEditingProject({ ...editingProject, category })
                        }
                      />
                      <BilingualField
                        label="Peran"
                        value={editingProject.role}
                        onChange={(role) =>
                          setEditingProject({ ...editingProject, role })
                        }
                      />
                    </div>
                    <BilingualField
                      label="Ringkasan Proyek"
                      multiline
                      rows={3}
                      value={editingProject.summary}
                      onChange={(summary) =>
                        setEditingProject({ ...editingProject, summary })
                      }
                    />
                    <BilingualArrayField
                      label="Detail & Fitur Utama"
                      value={editingProject.details}
                      onChange={(details) =>
                        setEditingProject({ ...editingProject, details })
                      }
                    />

                    <MediaUploader
                      label="Gambar Sampul Proyek"
                      folder="projects"
                      value={editingProject.coverImage}
                      onChange={(coverImage) =>
                        setEditingProject({ ...editingProject, coverImage })
                      }
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>URL Demo Langsung</label>
                        <input
                          type="text"
                          value={editingProject.liveUrl}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              liveUrl: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>URL GitHub</label>
                        <input
                          type="text"
                          value={editingProject.githubUrl}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              githubUrl: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Skill Frontend (pisahkan koma)
                        </label>
                        <input
                          type="text"
                          value={editingProject.frontendSkills.join(", ")}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              frontendSkills: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Skill Backend &amp; AI (pisahkan koma)
                        </label>
                        <input
                          type="text"
                          value={editingProject.backendSkills.join(", ")}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              backendSkills: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-3">
                      <label className="flex cursor-pointer items-center justify-between gap-3">
                        <div>
                          <span className="block text-sm font-medium text-white">
                            Tampilkan di Halaman Publik
                          </span>
                          <span className="block text-xs text-zinc-400">
                            Jika dinonaktifkan, proyek disimpan sebagai Draft dan tidak tampil ke pengunjung.
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={editingProject.isPublished !== false}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              isPublished: e.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-zinc-600 accent-sky-500"
                        />
                      </label>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingProject(createEmptyProject())}
                        className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
                      >
                        Batal / Baru
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          runAction(async () => {
                            await upsertProject(editingProject);
                            setProjects((prev) => {
                              const exists = prev.some(
                                (p) => p.slug === editingProject.slug
                              );
                              if (exists) {
                                return prev.map((p) =>
                                  p.slug === editingProject.slug
                                    ? editingProject
                                    : p
                                );
                              }
                              return [...prev, editingProject];
                            });
                          }, "Proyek berhasil disimpan dan diterjemahkan.")
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-sky-400 disabled:opacity-50"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {isPending ? "Menyimpan..." : "Simpan & Publikasikan"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={cardClass}>
                    <p className="text-sm text-zinc-400">
                      Pilih proyek di sebelah kiri atau klik{" "}
                      <strong>Tambah Proyek</strong>.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. REFLEKSI SEMESTER 2 */}
          {activeTab === "semester2" && (
            <div className="space-y-5">
              {/* Sub-section pills */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "cover", label: "1. Cover & Identitas" },
                    { id: "refleksi_umum", label: "2. Refleksi Umum" },
                    { id: "capaian_karakter", label: "3. Capaian Karakter" },
                    { id: "kesan_pesan", label: "4. Kesan & Pesan" },
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSemester2Sub(sub.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      semester2Sub === sub.id
                        ? "bg-sky-500 text-zinc-950"
                        : "border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:bg-zinc-800"
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {semester2Sub === "cover" && (
                <div className={cardClass}>
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <h3 className="text-sm font-semibold text-white">
                      1. Cover &amp; Identitas Siswa
                    </h3>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        runAction(
                          () => saveSemester2Section("cover", semester2.cover),
                          "Cover Semester 2 berhasil disimpan."
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {isPending ? "Menyimpan..." : "Simpan & Publikasikan"}
                    </button>
                  </div>
                  <BilingualField
                    label="Judul Kreatif Refleksi"
                    value={semester2.cover.judulKreatif}
                    onChange={(judulKreatif) =>
                      setSemester2({
                        ...semester2,
                        cover: { ...semester2.cover, judulKreatif },
                      })
                    }
                  />
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className={labelClass}>Nama Siswa</label>
                      <input
                        type="text"
                        value={semester2.cover.namaSiswa}
                        onChange={(e) =>
                          setSemester2({
                            ...semester2,
                            cover: {
                              ...semester2.cover,
                              namaSiswa: e.target.value,
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>NIS</label>
                      <input
                        type="text"
                        value={semester2.cover.nis}
                        onChange={(e) =>
                          setSemester2({
                            ...semester2,
                            cover: { ...semester2.cover, nis: e.target.value },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Kelas</label>
                      <input
                        type="text"
                        value={semester2.cover.kelas}
                        onChange={(e) =>
                          setSemester2({
                            ...semester2,
                            cover: { ...semester2.cover, kelas: e.target.value },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <MediaUploader
                    label="Foto Profil Semester 2"
                    folder="semester2"
                    value={semester2.cover.fotoDiriPath}
                    onChange={(fotoDiriPath) =>
                      setSemester2({
                        ...semester2,
                        cover: { ...semester2.cover, fotoDiriPath },
                      })
                    }
                  />
                </div>
              )}

              {semester2Sub === "refleksi_umum" && (
                <div className={cardClass}>
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <h3 className="text-sm font-semibold text-white">
                      2. Refleksi Umum
                    </h3>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        runAction(
                          () =>
                            saveSemester2Section(
                              "refleksi_umum",
                              semester2.refleksiUmum
                            ),
                          "Refleksi umum berhasil disimpan."
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {isPending ? "Menyimpan..." : "Simpan & Publikasikan"}
                    </button>
                  </div>
                  <BilingualField
                    label="Pemahaman Diri Sebelum SMK"
                    multiline
                    rows={2}
                    value={semester2.refleksiUmum.pemahamanDiriSebelumSMK}
                    onChange={(pemahamanDiriSebelumSMK) =>
                      setSemester2({
                        ...semester2,
                        refleksiUmum: {
                          ...semester2.refleksiUmum,
                          pemahamanDiriSebelumSMK,
                        },
                      })
                    }
                  />
                  <BilingualField
                    label="Target & Harapan Awal Kelas X"
                    multiline
                    rows={2}
                    value={semester2.refleksiUmum.targetHarapanAwalKelasX}
                    onChange={(targetHarapanAwalKelasX) =>
                      setSemester2({
                        ...semester2,
                        refleksiUmum: {
                          ...semester2.refleksiUmum,
                          targetHarapanAwalKelasX,
                        },
                      })
                    }
                  />
                  <BilingualField
                    label="Nilai Terbesar Satu Semester"
                    value={semester2.refleksiUmum.nilaiTerbesarSatuSemester}
                    onChange={(nilaiTerbesarSatuSemester) =>
                      setSemester2({
                        ...semester2,
                        refleksiUmum: {
                          ...semester2.refleksiUmum,
                          nilaiTerbesarSatuSemester,
                        },
                      })
                    }
                  />
                  <BilingualField
                    label="Fokus Perbaikan Semester Berikutnya"
                    multiline
                    rows={2}
                    value={
                      semester2.refleksiUmum.fokusPerbaikanSemesterBerikutnya
                    }
                    onChange={(fokusPerbaikanSemesterBerikutnya) =>
                      setSemester2({
                        ...semester2,
                        refleksiUmum: {
                          ...semester2.refleksiUmum,
                          fokusPerbaikanSemesterBerikutnya,
                        },
                      })
                    }
                  />
                </div>
              )}

              {semester2Sub === "capaian_karakter" && (
                <div className={cardClass}>
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <h3 className="text-sm font-semibold text-white">
                      3. Capaian Karakter (Keagamaan, Kebugaran, Ketangguhan)
                    </h3>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        runAction(
                          () =>
                            saveSemester2Section(
                              "capaian_karakter",
                              semester2.capaianKarakter
                            ),
                          "Capaian karakter berhasil disimpan."
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {isPending ? "Menyimpan..." : "Simpan & Publikasikan"}
                    </button>
                  </div>
                  <BilingualField
                    label="Catatan Keagamaan"
                    multiline
                    rows={2}
                    value={semester2.capaianKarakter.keagamaan.deskripsi}
                    onChange={(deskripsi) =>
                      setSemester2({
                        ...semester2,
                        capaianKarakter: {
                          ...semester2.capaianKarakter,
                          keagamaan: {
                            ...semester2.capaianKarakter.keagamaan,
                            deskripsi,
                          },
                        },
                      })
                    }
                  />
                  <MediaUploader
                    label="Foto Dokumentasi Keagamaan"
                    folder="semester2"
                    value={semester2.capaianKarakter.keagamaan.fotoPath}
                    onChange={(fotoPath) =>
                      setSemester2({
                        ...semester2,
                        capaianKarakter: {
                          ...semester2.capaianKarakter,
                          keagamaan: {
                            ...semester2.capaianKarakter.keagamaan,
                            fotoPath,
                          },
                        },
                      })
                    }
                  />
                  <BilingualField
                    label="Catatan Kebugaran"
                    multiline
                    rows={2}
                    value={semester2.capaianKarakter.kebugaran.deskripsi}
                    onChange={(deskripsi) =>
                      setSemester2({
                        ...semester2,
                        capaianKarakter: {
                          ...semester2.capaianKarakter,
                          kebugaran: {
                            ...semester2.capaianKarakter.kebugaran,
                            deskripsi,
                          },
                        },
                      })
                    }
                  />
                  <MediaUploader
                    label="Foto Dokumentasi Kebugaran"
                    folder="semester2"
                    value={semester2.capaianKarakter.kebugaran.fotoPath}
                    onChange={(fotoPath) =>
                      setSemester2({
                        ...semester2,
                        capaianKarakter: {
                          ...semester2.capaianKarakter,
                          kebugaran: {
                            ...semester2.capaianKarakter.kebugaran,
                            fotoPath,
                          },
                        },
                      })
                    }
                  />
                  <BilingualField
                    label="Catatan Ketangguhan"
                    multiline
                    rows={2}
                    value={semester2.capaianKarakter.ketangguhan.deskripsi}
                    onChange={(deskripsi) =>
                      setSemester2({
                        ...semester2,
                        capaianKarakter: {
                          ...semester2.capaianKarakter,
                          ketangguhan: {
                            ...semester2.capaianKarakter.ketangguhan,
                            deskripsi,
                          },
                        },
                      })
                    }
                  />
                </div>
              )}

              {semester2Sub === "kesan_pesan" && (
                <div className={cardClass}>
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <h3 className="text-sm font-semibold text-white">
                      4. Kesan &amp; Pesan untuk Orang Tua / Wali Kelas
                    </h3>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        runAction(
                          () =>
                            saveSemester2Section(
                              "kesan_pesan",
                              semester2.kesanPesan
                            ),
                          "Kesan & pesan berhasil disimpan."
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {isPending ? "Menyimpan..." : "Simpan & Publikasikan"}
                    </button>
                  </div>
                  <BilingualField
                    label="Pesan untuk Orang Tua & Wali Kelas"
                    multiline
                    rows={3}
                    value={semester2.kesanPesan.pesanUntukOrangTua}
                    onChange={(pesanUntukOrangTua) =>
                      setSemester2({
                        ...semester2,
                        kesanPesan: {
                          ...semester2.kesanPesan,
                          pesanUntukOrangTua,
                        },
                      })
                    }
                  />
                  <MediaUploader
                    label="Foto Bersama Orang Tua (Opsional)"
                    folder="semester2"
                    value={semester2.kesanPesan.fotoBersamaOrangTuaPath}
                    onChange={(fotoBersamaOrangTuaPath) =>
                      setSemester2({
                        ...semester2,
                        kesanPesan: {
                          ...semester2.kesanPesan,
                          fotoBersamaOrangTuaPath,
                        },
                      })
                    }
                  />
                </div>
              )}
            </div>
          )}

          {/* 6. KOTAK MASUK */}
          {activeTab === "inbox" && (
            <div className="space-y-3">
              {messages.length === 0 ? (
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center text-sm text-zinc-400">
                  Belum ada pesan masuk.
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl border p-4 ${
                      msg.isRead
                        ? "border-zinc-800 bg-zinc-900/40"
                        : "border-sky-500/40 bg-sky-500/5"
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <div>
                        <span className="font-semibold text-white">
                          {msg.fullName}
                        </span>
                        <span className="ml-2 text-xs text-sky-400">
                          {msg.email}
                        </span>
                        <span className="ml-2 text-[11px] text-zinc-500">
                          {new Date(msg.createdAt).toLocaleString("id-ID")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            runAction(async () => {
                              await markMessageRead(msg.id, !msg.isRead);
                              setMessages((prev) =>
                                prev.map((m) =>
                                  m.id === msg.id
                                    ? { ...m, isRead: !m.isRead }
                                    : m
                                )
                              );
                            }, "Status pesan diperbarui.")
                          }
                          className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                        >
                          {msg.isRead ? (
                            <MailOpen className="h-3.5 w-3.5" />
                          ) : (
                            <Mail className="h-3.5 w-3.5 text-sky-400" />
                          )}
                          {msg.isRead ? "Sudah Dibaca" : "Tandai Dibaca"}
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            runAction(async () => {
                              await deleteMessage(msg.id);
                              setMessages((prev) =>
                                prev.filter((m) => m.id !== msg.id)
                              );
                            }, "Pesan dihapus.")
                          }
                          className="inline-flex items-center gap-1 rounded border border-red-500/40 px-2.5 py-1 text-xs text-red-300 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Hapus
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-300">
                      {msg.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
