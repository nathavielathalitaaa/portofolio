"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Check,
  ExternalLink,
  LogOut,
  Mail,
  MailOpen,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  deleteExperience,
  deleteMessage,
  deleteProject,
  deleteSkill,
  markMessageRead,
  saveSemester2Section,
  saveSiteConfig,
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

interface AdminDashboardProps {
  initialData: RawPortfolioData;
  initialMessages: ContactMessageRecord[];
  adminEmail: string;
}

const inputClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-sky-500 focus:outline-none";

const labelClass =
  "mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400";

export function AdminDashboard({
  initialData,
  initialMessages,
  adminEmail,
}: AdminDashboardProps) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [activeTab, setActiveTab] = useState<AdminTab>("profile");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [config, setConfig] = useState<SiteConfigRaw>(initialData.config);
  const [skills, setSkills] = useState<SkillRaw[]>(initialData.skills);
  const [editingSkill, setEditingSkill] = useState<SkillRaw | null>(null);

  const [experiences, setExperiences] = useState<ExperienceRaw[]>(
    initialData.experiences
  );
  const [editingExp, setEditingExp] = useState<ExperienceRaw | null>(null);

  const [projects, setProjects] = useState<ProjectRaw[]>(initialData.projects);
  const [editingProject, setEditingProject] = useState<ProjectRaw | null>(null);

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
          err instanceof Error ? err.message : "Operation failed"
        );
      }
    });
  }

  async function handleSignOut() {
    if (isSupabasePublicConfigured()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  }

  const unreadCount = messages.filter((m) => !m.isRead).length;

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: "profile", label: t("tabs.profile") },
    { id: "skills", label: `${t("tabs.skills")} (${skills.length})` },
    {
      id: "experiences",
      label: `${t("tabs.experiences")} (${experiences.length})`,
    },
    { id: "projects", label: `${t("tabs.projects")} (${projects.length})` },
    { id: "semester2", label: t("tabs.semester2") },
    {
      id: "inbox",
      label:
        unreadCount > 0
          ? `${t("tabs.inbox")} (${unreadCount})`
          : t("tabs.inbox"),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-4 border-b border-zinc-800 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {t("dashboardTitle")}
          </h1>
          <p className="mt-1 text-xs text-zinc-400">{adminEmail}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {t("viewSite")}
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t("signOut")}
          </button>
        </div>
      </header>

      {/* Status banner */}
      {statusMessage && (
        <div
          className={`mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            statusMessage.type === "success"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-red-500/40 bg-red-500/10 text-red-200"
          }`}
        >
          {statusMessage.type === "success" && <Check className="h-4 w-4" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <nav className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? "bg-sky-500 text-zinc-950"
                : "border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* TAB 1: PROFILE & SOCIAL */}
      {activeTab === "profile" && (
        <section className="space-y-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
          <BilingualField
            label="Site Title"
            value={config.title}
            onChange={(title) => setConfig({ ...config, title })}
          />
          <BilingualField
            label="Tagline"
            value={config.tagline}
            onChange={(tagline) => setConfig({ ...config, tagline })}
          />
          <BilingualField
            label="Short Description"
            multiline
            rows={2}
            value={config.descriptionShort}
            onChange={(descriptionShort) =>
              setConfig({ ...config, descriptionShort })
            }
          />
          <BilingualField
            label="Long Description"
            multiline
            rows={3}
            value={config.descriptionLong}
            onChange={(descriptionLong) =>
              setConfig({ ...config, descriptionLong })
            }
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={labelClass}>Author Full Name</label>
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
              <label className={labelClass}>Hero First Name</label>
              <input
                type="text"
                value={config.authorFirstName}
                onChange={(e) =>
                  setConfig({ ...config, authorFirstName: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Hero Last Name</label>
              <input
                type="text"
                value={config.authorLastName}
                onChange={(e) =>
                  setConfig({ ...config, authorLastName: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Public Email</label>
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
              <label className={labelClass}>Semester 1 External URL</label>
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
              <label className={labelClass}>Resume / CV URL (Optional)</label>
              <input
                type="text"
                value={config.resumeUrl}
                onChange={(e) =>
                  setConfig({ ...config, resumeUrl: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Site URL</label>
              <input
                type="url"
                value={config.siteUrl}
                onChange={(e) =>
                  setConfig({ ...config, siteUrl: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>GitHub URL</label>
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
              <label className={labelClass}>LinkedIn URL</label>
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
              <label className={labelClass}>Instagram URL</label>
              <input
                type="url"
                value={config.social.instagram}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    social: { ...config.social, instagram: e.target.value },
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>WhatsApp URL</label>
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

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={() => runAction(() => saveSiteConfig(config), t("saved"))}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-sky-400 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {isPending ? t("saving") : t("save")}
            </button>
          </div>
        </section>
      )}

      {/* TAB 2: SKILLS 3D */}
      {activeTab === "skills" && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-400">
              3D Keyboard Keycaps: {skills.length} / 96 (min 1, max 96)
            </p>
            <button
              type="button"
              onClick={() =>
                setEditingSkill({
                  id: "",
                  slug: "",
                  label: "",
                  shortDescription: { id: "", en: "" },
                  color: "#38bdf8",
                  keyboardColor: "#1e293b",
                  icon: "/assets/keyboard/logos/python.svg",
                  keyboardIcon: "/assets/keyboard/logos/python.svg",
                  shortcut: "",
                  sortOrder: skills.length + 1,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-sky-400"
            >
              <Plus className="h-3.5 w-3.5" />
              {t("add")}
            </button>
          </div>

          {editingSkill && (
            <div className="space-y-4 rounded-2xl border border-sky-500/40 bg-zinc-900/90 p-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>Slug (Unique)</label>
                  <input
                    type="text"
                    value={editingSkill.slug}
                    onChange={(e) =>
                      setEditingSkill({ ...editingSkill, slug: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Label</label>
                  <input
                    type="text"
                    value={editingSkill.label}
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
                  <label className={labelClass}>Sort Order</label>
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
                label="Keycap Description"
                multiline
                rows={2}
                value={editingSkill.shortDescription}
                onChange={(shortDescription) =>
                  setEditingSkill({ ...editingSkill, shortDescription })
                }
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>Accent Color</label>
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
                  <label className={labelClass}>Keycap Color</label>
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
                  <label className={labelClass}>Keyboard Shortcut</label>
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
                label="Icon / SVG URL"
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

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingSkill(null)}
                  className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300"
                >
                  {t("cancel")}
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
                            s.slug === editingSkill.slug ? editingSkill : s
                          );
                        }
                        return [...prev, editingSkill];
                      });
                      setEditingSkill(null);
                    }, t("saved"))
                  }
                  className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950"
                >
                  {t("save")}
                </button>
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((skill) => (
              <div
                key={skill.slug}
                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">
                      {skill.label}
                    </span>
                    <span className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-400">
                      #{skill.sortOrder} · {skill.slug}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-zinc-400">
                    {skill.shortDescription.id}
                  </p>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingSkill(skill)}
                    className="rounded border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                  >
                    {t("edit")}
                  </button>
                  <button
                    type="button"
                    disabled={isPending || skills.length <= 1}
                    onClick={() =>
                      runAction(async () => {
                        await deleteSkill(skill.id || skill.slug);
                        setSkills((prev) =>
                          prev.filter((s) => s.slug !== skill.slug)
                        );
                      }, t("saved"))
                    }
                    className="rounded border border-red-500/40 px-2.5 py-1 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-40"
                  >
                    {t("delete")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: EXPERIENCES */}
      {activeTab === "experiences" && (
        <section className="space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditingExp({
                  id: "",
                  title: { id: "", en: "" },
                  company: { id: "", en: "" },
                  periods: [{ start: "2026", end: "Present" }],
                  description: { id: [], en: [] },
                  skillSlugs: [],
                  credentialUrl: "",
                  sortOrder: experiences.length + 1,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-zinc-950"
            >
              <Plus className="h-3.5 w-3.5" />
              {t("add")}
            </button>
          </div>

          {editingExp && (
            <div className="space-y-4 rounded-2xl border border-sky-500/40 bg-zinc-900/90 p-5">
              <BilingualField
                label="Role / Title"
                value={editingExp.title}
                onChange={(title) => setEditingExp({ ...editingExp, title })}
              />
              <BilingualField
                label="Organization / Institution"
                value={editingExp.company}
                onChange={(company) =>
                  setEditingExp({ ...editingExp, company })
                }
              />
              <BilingualArrayField
                label="Highlights"
                value={editingExp.description}
                onChange={(description) =>
                  setEditingExp({ ...editingExp, description })
                }
              />
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>Start Year</label>
                  <input
                    type="text"
                    value={editingExp.periods[0]?.start ?? ""}
                    onChange={(e) =>
                      setEditingExp({
                        ...editingExp,
                        periods: [
                          {
                            start: e.target.value,
                            end: editingExp.periods[0]?.end ?? "Present",
                          },
                        ],
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>End Year</label>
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
                    Skill Slugs (comma-separated)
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
                label="Credential / Certificate URL (PDF or Image, optional)"
                folder="certificates"
                accept="image/*,application/pdf"
                value={editingExp.credentialUrl ?? ""}
                onChange={(credentialUrl) =>
                  setEditingExp({ ...editingExp, credentialUrl })
                }
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingExp(null)}
                  className="rounded-lg border border-zinc-700 px-4 py-2 text-xs text-zinc-300"
                >
                  {t("cancel")}
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    runAction(async () => {
                      await upsertExperience(editingExp);
                      setEditingExp(null);
                    }, t("saved"))
                  }
                  className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950"
                >
                  {t("save")}
                </button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {experiences.map((exp) => (
              <div
                key={exp.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-semibold text-white">{exp.title.id}</h3>
                  <p className="text-xs text-zinc-400">
                    {exp.company.id} · {exp.periods[0]?.start} –{" "}
                    {exp.periods[0]?.end}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingExp(exp)}
                    className="rounded border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200 hover:bg-zinc-800"
                  >
                    {t("edit")}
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
                      }, t("saved"))
                    }
                    className="rounded border border-red-500/40 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/10"
                  >
                    {t("delete")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: PROJECTS */}
      {activeTab === "projects" && (
        <section className="space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditingProject({
                  id: "",
                  slug: "",
                  title: "",
                  subtitle: { id: "", en: "" },
                  category: { id: "", en: "" },
                  year: "2026",
                  role: { id: "", en: "" },
                  summary: { id: "", en: "" },
                  details: { id: [], en: [] },
                  coverImage: "/assets/HRIS_SINERGI.png",
                  galleryImages: [],
                  liveUrl: "",
                  githubUrl: "",
                  frontendSkills: [],
                  backendSkills: [],
                  sortOrder: projects.length + 1,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-zinc-950"
            >
              <Plus className="h-3.5 w-3.5" />
              {t("add")}
            </button>
          </div>

          {editingProject && (
            <div className="space-y-4 rounded-2xl border border-sky-500/40 bg-zinc-900/90 p-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>Slug (Unique)</label>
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
                  <label className={labelClass}>Project Title</label>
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
                  <label className={labelClass}>Year</label>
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
                label="Subtitle"
                value={editingProject.subtitle}
                onChange={(subtitle) =>
                  setEditingProject({ ...editingProject, subtitle })
                }
              />
              <BilingualField
                label="Category"
                value={editingProject.category}
                onChange={(category) =>
                  setEditingProject({ ...editingProject, category })
                }
              />
              <BilingualField
                label="Role"
                value={editingProject.role}
                onChange={(role) =>
                  setEditingProject({ ...editingProject, role })
                }
              />
              <BilingualField
                label="Summary"
                multiline
                rows={3}
                value={editingProject.summary}
                onChange={(summary) =>
                  setEditingProject({ ...editingProject, summary })
                }
              />
              <BilingualArrayField
                label="Details / Highlights"
                value={editingProject.details}
                onChange={(details) =>
                  setEditingProject({ ...editingProject, details })
                }
              />

              <MediaUploader
                label="Cover Image"
                folder="projects"
                value={editingProject.coverImage}
                onChange={(coverImage) =>
                  setEditingProject({ ...editingProject, coverImage })
                }
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Live Demo URL</label>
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
                  <label className={labelClass}>GitHub URL</label>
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
                    Frontend Skill Slugs (comma-separated)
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
                    Backend & AI Skill Slugs (comma-separated)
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

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="rounded-lg border border-zinc-700 px-4 py-2 text-xs text-zinc-300"
                >
                  {t("cancel")}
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
                            p.slug === editingProject.slug ? editingProject : p
                          );
                        }
                        return [...prev, editingProject];
                      });
                      setEditingProject(null);
                    }, t("saved"))
                  }
                  className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950"
                >
                  {t("save")}
                </button>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {projects.map((proj) => (
              <div
                key={proj.slug}
                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 p-4"
              >
                <div>
                  <h3 className="font-semibold text-white">{proj.title}</h3>
                  <p className="mt-1 text-xs text-sky-400">
                    {proj.category.id}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs text-zinc-400">
                    {proj.summary.id}
                  </p>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingProject(proj)}
                    className="rounded border border-zinc-700 px-3 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                  >
                    {t("edit")}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      runAction(async () => {
                        await deleteProject(proj.id || proj.slug);
                        setProjects((prev) =>
                          prev.filter((p) => p.slug !== proj.slug)
                        );
                      }, t("saved"))
                    }
                    className="rounded border border-red-500/40 px-3 py-1 text-xs text-red-300 hover:bg-red-500/10"
                  >
                    {t("delete")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 5: SEMESTER 2 */}
      {activeTab === "semester2" && (
        <section className="space-y-6">
          {/* Section 1: Cover */}
          <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">
                1. Cover & Identitas
              </h2>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  runAction(
                    () => saveSemester2Section("cover", semester2.cover),
                    t("saved")
                  )
                }
                className="rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950"
              >
                {t("save")}
              </button>
            </div>
            <BilingualField
              label="Judul Kreatif"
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
                      cover: { ...semester2.cover, namaSiswa: e.target.value },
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

          {/* Section 2: Refleksi Umum */}
          <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">
                2. Refleksi Umum
              </h2>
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
                    t("saved")
                  )
                }
                className="rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950"
              >
                {t("save")}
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
              value={semester2.refleksiUmum.fokusPerbaikanSemesterBerikutnya}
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

          {/* Section 3: Capaian Karakter */}
          <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">
                3. Capaian Karakter (Keagamaan, Kebugaran, Ketangguhan)
              </h2>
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
                    t("saved")
                  )
                }
                className="rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950"
              >
                {t("save")}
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
              label="Foto Keagamaan"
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
              label="Foto Kebugaran"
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

          {/* Section 4: Kesan & Pesan */}
          <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">
                4. Kesan & Pesan Orang Tua / Wali Kelas
              </h2>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  runAction(
                    () =>
                      saveSemester2Section("kesan_pesan", semester2.kesanPesan),
                    t("saved")
                  )
                }
                className="rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950"
              >
                {t("save")}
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
                  kesanPesan: { ...semester2.kesanPesan, pesanUntukOrangTua },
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
        </section>
      )}

      {/* TAB 6: INBOX */}
      {activeTab === "inbox" && (
        <section className="space-y-3">
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center text-sm text-zinc-400">
              {t("emptyInbox")}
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
                      {new Date(msg.createdAt).toLocaleString()}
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
                              m.id === msg.id ? { ...m, isRead: !m.isRead } : m
                            )
                          );
                        }, t("saved"))
                      }
                      className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                    >
                      {msg.isRead ? (
                        <MailOpen className="h-3.5 w-3.5" />
                      ) : (
                        <Mail className="h-3.5 w-3.5 text-sky-400" />
                      )}
                      {msg.isRead ? t("read") : t("markRead")}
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
                        }, t("saved"))
                      }
                      className="inline-flex items-center gap-1 rounded border border-red-500/40 px-2.5 py-1 text-xs text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {t("delete")}
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-300">
                  {msg.message}
                </p>
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}
