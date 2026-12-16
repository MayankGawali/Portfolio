'use client';

import { useEffect, useState, type FormEvent } from "react";
import {
  Activity,
  Award,
  Bot,
  ExternalLink,
  FileText,
  FolderGit2,
  GitBranch,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Sparkles,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AdminAiAndAuditorPanel,
  AdminGitHubStudioPanel,
  AdminMediaLibraryPanel,
} from "@/components/admin/AdminControlPanels";
import {
  AdminCredentialsPanel,
  AdminSkillsPanel,
} from "@/components/admin/AdminCredentialsPanel";
import {
  AdminInboxPanel,
  AdminResumePanel,
} from "@/components/admin/AdminInboxAndResumePanel";
import { AdminProjectsPanel } from "@/components/admin/AdminProjectsPanel";
import {
  FileUploadButton,
  ToastBanner,
  inputCls,
  labelCls,
  type AdminToast,
} from "@/components/admin/AdminShared";
import { cn } from "@/lib/utils";

type OverviewResponse = {
  admin: { userId: string; email: string; name: string };
  stats: {
    projectsTotal: number;
    projectsPublished: number;
    projectsDraft: number;
    skillsTotal: number;
    experiencesTotal: number;
    educationTotal: number;
    certificationsTotal: number;
    unreadMessages: number;
    totalMessages: number;
    hasPublishedResume: boolean;
    mediaAssetsCount: number;
    storageBytes: number;
    githubUsername: string | null;
    announcementActive: boolean;
    customCursorEnabled: boolean;
  };
  aiStatus?: {
    enabled: boolean;
    provider: string;
    model: string | null;
    dailyBudget: number;
    usedToday: number;
  };
  analytics?: {
    events: Array<{ eventType: string; count: number }>;
    topPaths: Array<{ path: string; views: number }>;
  };
  recentLogs: Array<{
    id: string;
    action: string;
    entity: string;
    entityId: string | null;
    createdAt: string;
  }>;
};

type SettingsState = {
  siteTitle: string;
  siteTagline: string;
  heroBadge: string;
  heroName: string;
  heroRole: string;
  heroIntro: string;
  heroPhilosophy: string;
  availabilityText: string;
  availabilityOpen: boolean;
  githubUsername: string;
  whatsappUrl: string;
  contactEmail: string;
  seoTitle: string;
  seoDescription: string;
  seoOgImageUrl: string;
  canonicalUrl: string;
  showProficiency: boolean;
  announcementText: string;
  announcementActive: boolean;
  customCursorEnabled: boolean;
};

type AboutState = {
  headline: string;
  personalIntro: string;
  developerJourney: string;
  technicalInterests: string;
  problemSolvingPhilosophy: string;
  fullStackCapabilities: string;
  uiUxPhilosophy: string;
  engineeringPrinciplesText: string;
  portraitUrl: string;
  portraitAlt: string;
  location: string;
};

const NAV_TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "ai-copilot", label: "AI & Quality Auditor", icon: Bot },
  { id: "settings", label: "Hero, Identity & SEO", icon: Settings },
  { id: "about", label: "About & Portrait", icon: User },
  { id: "skills", label: "Technical Skills", icon: Sparkles },
  { id: "projects", label: "Projects & Galleries", icon: FolderGit2 },
  { id: "media", label: "Media Library", icon: ImageIcon },
  { id: "credentials", label: "Experience & Social", icon: Award },
  { id: "github", label: "GitHub Studio", icon: GitBranch },
  { id: "resume", label: "Resume PDF", icon: FileText },
  { id: "inbox", label: "Contact Inbox", icon: Inbox },
] as const;

type TabId = (typeof NAV_TABS)[number]["id"];

export function AdminStudio({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandFilter, setCommandFilter] = useState("");
  const [toast, setToast] = useState<AdminToast | null>(null);
  const [overview, setOverview] = useState<OverviewResponse | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === "Escape" && commandOpen) {
        setCommandOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandOpen]);

  const [settings, setSettings] = useState<SettingsState>({
    siteTitle: "",
    siteTagline: "",
    heroBadge: "",
    heroName: "",
    heroRole: "",
    heroIntro: "",
    heroPhilosophy: "",
    availabilityText: "",
    availabilityOpen: true,
    githubUsername: "",
    whatsappUrl: "",
    contactEmail: "",
    seoTitle: "",
    seoDescription: "",
    seoOgImageUrl: "",
    canonicalUrl: "",
    showProficiency: false,
    announcementText: "",
    announcementActive: false,
    customCursorEnabled: true,
  });

  const [about, setAbout] = useState<AboutState>({
    headline: "",
    personalIntro: "",
    developerJourney: "",
    technicalInterests: "",
    problemSolvingPhilosophy: "",
    fullStackCapabilities: "",
    uiUxPhilosophy: "",
    engineeringPrinciplesText: "",
    portraitUrl: "",
    portraitAlt: "",
    location: "",
  });

  const [savingSettings, setSavingSettings] = useState(false);
  const [savingAbout, setSavingAbout] = useState(false);

  async function refreshOverview() {
    const res = await fetch("/api/admin/overview");
    const json = (await res.json()) as {
      ok: boolean;
      data?: OverviewResponse;
    };
    if (json.ok && json.data) setOverview(json.data);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/overview").then((r) => r.json()),
      fetch("/api/admin/settings").then((r) => r.json()),
      fetch("/api/admin/about").then((r) => r.json()),
    ]).then(([ovRes, setRes, abRes]) => {
      if (!active) return;
      if (ovRes.ok && ovRes.data) setOverview(ovRes.data);
      if (setRes.ok && setRes.data) {
        const s = setRes.data;
        setSettings({
          siteTitle: s.siteTitle || "",
          siteTagline: s.siteTagline || "",
          heroBadge: s.heroBadge || "",
          heroName: s.heroName || "",
          heroRole: s.heroRole || "",
          heroIntro: s.heroIntro || "",
          heroPhilosophy: s.heroPhilosophy || "",
          availabilityText: s.availabilityText || "",
          availabilityOpen: Boolean(s.availabilityOpen),
          githubUsername: s.githubUsername || "",
          whatsappUrl: s.whatsappUrl || "",
          contactEmail: s.contactEmail || "",
          seoTitle: s.seoTitle || "",
          seoDescription: s.seoDescription || "",
          seoOgImageUrl: s.seoOgImageUrl || "",
          canonicalUrl: s.canonicalUrl || "",
          showProficiency: Boolean(s.showProficiency),
          announcementText: s.announcementText || "",
          announcementActive: Boolean(s.announcementActive),
          customCursorEnabled: s.customCursorEnabled !== false,
        });
      }
      if (abRes.ok && abRes.data) {
        const a = abRes.data;
        setAbout({
          headline: a.headline || "",
          personalIntro: a.personalIntro || "",
          developerJourney: a.developerJourney || "",
          technicalInterests: a.technicalInterests || "",
          problemSolvingPhilosophy: a.problemSolvingPhilosophy || "",
          fullStackCapabilities: a.fullStackCapabilities || "",
          uiUxPhilosophy: a.uiUxPhilosophy || "",
          engineeringPrinciplesText: (a.engineeringPrinciples || []).join(
            "\n"
          ),
          portraitUrl: a.portraitUrl || "",
          portraitAlt: a.portraitAlt || "",
          location: a.location || "",
        });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function saveSettings(e: FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setToast({
          type: "error",
          message: json.error || "Failed to save settings.",
        });
        return;
      }
      setToast({
        type: "success",
        message: "Identity, Hero & SEO settings saved and revalidated.",
      });
      await refreshOverview();
    } finally {
      setSavingSettings(false);
    }
  }

  async function saveAbout(e: FormEvent) {
    e.preventDefault();
    setSavingAbout(true);
    try {
      const res = await fetch("/api/admin/about", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline: about.headline,
          personalIntro: about.personalIntro,
          developerJourney: about.developerJourney,
          technicalInterests: about.technicalInterests,
          problemSolvingPhilosophy: about.problemSolvingPhilosophy,
          fullStackCapabilities: about.fullStackCapabilities,
          uiUxPhilosophy: about.uiUxPhilosophy,
          engineeringPrinciples: about.engineeringPrinciplesText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
          portraitUrl: about.portraitUrl || null,
          portraitAlt: about.portraitAlt || null,
          location: about.location || null,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setToast({
          type: "error",
          message: json.error || "Failed to save About profile.",
        });
        return;
      }
      setToast({
        type: "success",
        message: "About profile & portrait updated.",
      });
      await refreshOverview();
    } finally {
      setSavingAbout(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-canvas/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent/40 bg-accent/10 font-mono text-xs font-bold text-accent">
              ADM
            </span>
            <div>
              <p className="font-display text-sm font-bold text-ink">
                Portfolio Studio Console
              </p>
              <p className="font-mono text-[10px] text-subtle">
                {adminName} · {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-surface px-3 py-2 font-mono text-xs text-muted hover:border-accent/50 hover:text-ink"
              title="Command Palette (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>Command</span>
              <kbd className="rounded border border-ink/15 px-1 text-[10px]">
                Ctrl K
              </kbd>
            </button>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-surface px-3.5 py-2 font-mono text-xs text-ink hover:border-accent/50"
            >
              <span>Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2 font-mono text-xs text-danger hover:bg-danger/20"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin modules"
            className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 lg:sticky lg:top-24"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex shrink-0 items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left font-mono text-xs transition-colors",
                    active
                      ? "border-accent/50 bg-accent/12 text-accent"
                      : "border-transparent bg-surface/60 text-muted hover:border-ink/10 hover:text-ink"
                  )}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.id === "inbox" &&
                    overview &&
                    overview.stats.unreadMessages > 0 && (
                      <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-canvas">
                        {overview.stats.unreadMessages}
                      </span>
                    )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Module Workspace */}
        <main id="main-content" className="lg:col-span-9 space-y-8">
          {activeTab === "overview" && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-3xl font-bold text-ink">
                  Studio Overview
                </h1>
                <p className="mt-1 text-sm text-muted">
                  Manage public portfolio content, drafts, uploads, and
                  inquiries without touching source code.
                </p>
              </div>

              {overview && (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <StatCard
                      label="Published / Drafts"
                      value={`${overview.stats.projectsPublished} / ${overview.stats.projectsDraft}`}
                    />
                    <StatCard
                      label="Technical Skills"
                      value={String(overview.stats.skillsTotal)}
                    />
                    <StatCard
                      label="Unread Inquiries"
                      value={String(overview.stats.unreadMessages)}
                      accent={overview.stats.unreadMessages > 0}
                    />
                    <StatCard
                      label="Resume Status"
                      value={
                        overview.stats.hasPublishedResume ? "Published" : "Pending"
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-ink/12 bg-surface p-5 space-y-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
                        AI Service Status
                      </p>
                      <p className="font-display text-lg font-bold text-accent uppercase">
                        {overview.aiStatus?.provider || "retrieval"}
                      </p>
                      <p className="font-mono text-[11px] text-muted">
                        24h Quota: {overview.aiStatus?.usedToday ?? 0} /{" "}
                        {overview.aiStatus?.dailyBudget ?? 120}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-ink/12 bg-surface p-5 space-y-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
                        Media &amp; Storage
                      </p>
                      <p className="font-display text-lg font-bold text-ink">
                        {overview.stats.mediaAssetsCount} assets
                      </p>
                      <p className="font-mono text-[11px] text-muted">
                        {(overview.stats.storageBytes / (1024 * 1024)).toFixed(2)} MB stored
                      </p>
                    </div>
                    <div className="rounded-2xl border border-ink/12 bg-surface p-5 space-y-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
                        GitHub Sync Target
                      </p>
                      <p className="font-display text-lg font-bold text-ink">
                        {overview.stats.githubUsername || "Not Configured"}
                      </p>
                      <p className="font-mono text-[11px] text-muted">
                        Cursor FX: {overview.stats.customCursorEnabled ? "Enabled" : "Disabled"}
                      </p>
                    </div>
                  </div>

                  {overview.analytics &&
                    (overview.analytics.events.length > 0 ||
                      overview.analytics.topPaths.length > 0) && (
                      <div className="rounded-2xl border border-ink/12 bg-surface p-6 space-y-4">
                        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                          First-Party Visitor Telemetry (30d)
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {overview.analytics.events.map((ev) => (
                            <span
                              key={ev.eventType}
                              className="rounded-lg border border-ink/12 bg-canvas px-3 py-1.5 font-mono text-xs text-ink"
                            >
                              {ev.eventType}:{" "}
                              <strong className="text-accent">{ev.count}</strong>
                            </span>
                          ))}
                        </div>
                        {overview.analytics.topPaths.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {overview.analytics.topPaths.map((p) => (
                              <span
                                key={p.path}
                                className="rounded-md bg-panel px-2.5 py-1 font-mono text-[11px] text-muted"
                              >
                                {p.path} ({p.views})
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                </>
              )}

              <div className="rounded-2xl border border-ink/12 bg-surface p-6 space-y-4">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-accent">
                  <Activity className="h-4 w-4" aria-hidden="true" />
                  <span>Recent Administrative Activity</span>
                </div>
                {overview?.recentLogs.length ? (
                  <div className="space-y-2">
                    {overview.recentLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/8 bg-canvas px-4 py-2.5 font-mono text-xs"
                      >
                        <span className="text-ink">
                          {log.action}{" "}
                          <span className="text-subtle">({log.entity})</span>
                        </span>
                        <span className="text-subtle">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="font-mono text-xs text-subtle">
                    No activity recorded yet.
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <form
              onSubmit={saveSettings}
              className="rounded-2xl border border-ink/12 bg-surface p-6 sm:p-8 space-y-6"
            >
              <div className="border-b border-ink/10 pb-4">
                <h2 className="font-display text-2xl font-bold text-ink">
                  Hero, Personal Identity &amp; SEO Settings
                </h2>
                <p className="text-xs text-muted">
                  Updates immediately revalidate the public portfolio.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Hero Name *</label>
                  <input
                    required
                    className={inputCls}
                    value={settings.heroName}
                    onChange={(e) =>
                      setSettings({ ...settings, heroName: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Professional Role *</label>
                  <input
                    required
                    className={inputCls}
                    value={settings.heroRole}
                    onChange={(e) =>
                      setSettings({ ...settings, heroRole: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Hero Status Badge *</label>
                  <input
                    required
                    className={inputCls}
                    value={settings.heroBadge}
                    onChange={(e) =>
                      setSettings({ ...settings, heroBadge: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Availability Notice *</label>
                  <input
                    required
                    className={inputCls}
                    value={settings.availabilityText}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        availabilityText: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Hero Introduction *</label>
                <textarea
                  required
                  rows={3}
                  className={inputCls}
                  value={settings.heroIntro}
                  onChange={(e) =>
                    setSettings({ ...settings, heroIntro: e.target.value })
                  }
                />
              </div>

              <div>
                <label className={labelCls}>Engineering Philosophy *</label>
                <textarea
                  required
                  rows={3}
                  className={inputCls}
                  value={settings.heroPhilosophy}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      heroPhilosophy: e.target.value,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-ink/10 pt-5">
                <div>
                  <label className={labelCls}>GitHub Username</label>
                  <input
                    className={inputCls}
                    placeholder="octocat"
                    value={settings.githubUsername}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        githubUsername: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Contact Email</label>
                  <input
                    type="email"
                    className={inputCls}
                    placeholder="you@domain.com"
                    value={settings.contactEmail}
                    onChange={(e) =>
                      setSettings({ ...settings, contactEmail: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>WhatsApp Click-to-Chat URL</label>
                  <input
                    className={inputCls}
                    placeholder="https://wa.me/15551234567"
                    value={settings.whatsappUrl}
                    onChange={(e) =>
                      setSettings({ ...settings, whatsappUrl: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-ink/10 pt-5">
                <div>
                  <label className={labelCls}>Website Title *</label>
                  <input
                    required
                    className={inputCls}
                    value={settings.siteTitle}
                    onChange={(e) =>
                      setSettings({ ...settings, siteTitle: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Site Tagline *</label>
                  <input
                    required
                    className={inputCls}
                    value={settings.siteTagline}
                    onChange={(e) =>
                      setSettings({ ...settings, siteTagline: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>SEO Meta Title *</label>
                  <input
                    required
                    className={inputCls}
                    value={settings.seoTitle}
                    onChange={(e) =>
                      setSettings({ ...settings, seoTitle: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Canonical URL</label>
                  <input
                    className={inputCls}
                    placeholder="https://yourdomain.com"
                    value={settings.canonicalUrl}
                    onChange={(e) =>
                      setSettings({ ...settings, canonicalUrl: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>SEO Meta Description *</label>
                  <textarea
                    required
                    rows={2}
                    className={inputCls}
                    value={settings.seoDescription}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        seoDescription: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={settings.availabilityOpen}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        availabilityOpen: e.target.checked,
                      })
                    }
                  />
                  Show active availability indicator
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={settings.showProficiency}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        showProficiency: e.target.checked,
                      })
                    }
                  />
                  Show configured skill proficiency bars (if set)
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={settings.customCursorEnabled}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        customCursorEnabled: e.target.checked,
                      })
                    }
                  />
                  Enable contextual interactive cursor globally
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={settings.announcementActive}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        announcementActive: e.target.checked,
                      })
                    }
                  />
                  Display top site announcement bar
                </label>
              </div>

              <div>
                <label className={labelCls}>Announcement Banner Text</label>
                <input
                  className={inputCls}
                  value={settings.announcementText}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      announcementText: e.target.value,
                    })
                  }
                  placeholder="Optional notice banner shown below the navbar..."
                />
              </div>

              <div className="flex justify-end border-t border-ink/10 pt-4">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="rounded-lg bg-accent px-6 py-2.5 font-mono text-xs font-semibold text-canvas uppercase disabled:opacity-60"
                >
                  {savingSettings ? "Saving..." : "Save Settings"}
                </button>
              </div>
            </form>
          )}

          {activeTab === "about" && (
            <form
              onSubmit={saveAbout}
              className="rounded-2xl border border-ink/12 bg-surface p-6 sm:p-8 space-y-6"
            >
              <div className="border-b border-ink/10 pb-4">
                <h2 className="font-display text-2xl font-bold text-ink">
                  About Content &amp; Profile Photo
                </h2>
              </div>

              {/* Portrait Upload */}
              <div className="flex flex-wrap items-center gap-5 rounded-xl border border-ink/10 bg-canvas/70 p-4">
                <div className="relative h-24 w-20 overflow-hidden rounded-xl border border-ink/15 bg-panel shrink-0">
                  {about.portraitUrl ? (
                    <Image
                      src={about.portraitUrl}
                      alt={about.portraitAlt || "Portrait preview"}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-mono text-[10px] text-subtle">
                      No Photo
                    </div>
                  )}
                </div>
                <div className="space-y-2 flex-1 min-w-[220px]">
                  <FileUploadButton
                    kind="image"
                    label="Upload Portrait Photo"
                    accept="image/png,image/jpeg,image/webp"
                    onUploaded={(asset) => {
                      setAbout({
                        ...about,
                        portraitUrl: asset.publicUrl,
                        portraitAlt: about.portraitAlt || asset.originalName,
                      });
                      setToast({
                        type: "success",
                        message: "Portrait uploaded. Click Save About to apply.",
                      });
                    }}
                    onError={(msg) => setToast({ type: "error", message: msg })}
                  />
                  <input
                    className={inputCls}
                    placeholder="Portrait URL or leave blank"
                    value={about.portraitUrl}
                    onChange={(e) =>
                      setAbout({ ...about, portraitUrl: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Section Headline *</label>
                  <input
                    required
                    className={inputCls}
                    value={about.headline}
                    onChange={(e) =>
                      setAbout({ ...about, headline: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Location</label>
                  <input
                    className={inputCls}
                    value={about.location}
                    onChange={(e) =>
                      setAbout({ ...about, location: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Personal Introduction *</label>
                <textarea
                  required
                  rows={3}
                  className={inputCls}
                  value={about.personalIntro}
                  onChange={(e) =>
                    setAbout({ ...about, personalIntro: e.target.value })
                  }
                />
              </div>

              <div>
                <label className={labelCls}>Developer Journey *</label>
                <textarea
                  required
                  rows={3}
                  className={inputCls}
                  value={about.developerJourney}
                  onChange={(e) =>
                    setAbout({ ...about, developerJourney: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Full-Stack Capabilities *</label>
                  <textarea
                    required
                    rows={3}
                    className={inputCls}
                    value={about.fullStackCapabilities}
                    onChange={(e) =>
                      setAbout({
                        ...about,
                        fullStackCapabilities: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>UI/UX Philosophy *</label>
                  <textarea
                    required
                    rows={3}
                    className={inputCls}
                    value={about.uiUxPhilosophy}
                    onChange={(e) =>
                      setAbout({ ...about, uiUxPhilosophy: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Technical Interests *</label>
                  <textarea
                    required
                    rows={3}
                    className={inputCls}
                    value={about.technicalInterests}
                    onChange={(e) =>
                      setAbout({
                        ...about,
                        technicalInterests: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>
                    Problem-Solving Philosophy *
                  </label>
                  <textarea
                    required
                    rows={3}
                    className={inputCls}
                    value={about.problemSolvingPhilosophy}
                    onChange={(e) =>
                      setAbout({
                        ...about,
                        problemSolvingPhilosophy: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>
                  Engineering Principles (one per line)
                </label>
                <textarea
                  rows={4}
                  className={inputCls}
                  value={about.engineeringPrinciplesText}
                  onChange={(e) =>
                    setAbout({
                      ...about,
                      engineeringPrinciplesText: e.target.value,
                    })
                  }
                />
              </div>

              <div className="flex justify-end border-t border-ink/10 pt-4">
                <button
                  type="submit"
                  disabled={savingAbout}
                  className="rounded-lg bg-accent px-6 py-2.5 font-mono text-xs font-semibold text-canvas uppercase disabled:opacity-60"
                >
                  {savingAbout ? "Saving..." : "Save About Profile"}
                </button>
              </div>
            </form>
          )}

          {activeTab === "skills" && (
            <AdminSkillsPanel
              onNotify={setToast}
              onMutated={() => void refreshOverview()}
            />
          )}

          {activeTab === "projects" && (
            <AdminProjectsPanel
              onNotify={setToast}
              onMutated={() => void refreshOverview()}
            />
          )}

          {activeTab === "credentials" && (
            <AdminCredentialsPanel
              onNotify={setToast}
              onMutated={() => void refreshOverview()}
            />
          )}

          {activeTab === "resume" && (
            <AdminResumePanel
              onNotify={setToast}
              onMutated={() => void refreshOverview()}
            />
          )}

          {activeTab === "ai-copilot" && (
            <AdminAiAndAuditorPanel
              onNotify={setToast}
              onJumpToTab={(tab) => {
                if (NAV_TABS.some((t) => t.id === tab)) {
                  setActiveTab(tab as TabId);
                }
              }}
            />
          )}

          {activeTab === "media" && (
            <AdminMediaLibraryPanel
              onNotify={setToast}
              onMutated={() => void refreshOverview()}
            />
          )}

          {activeTab === "github" && (
            <AdminGitHubStudioPanel onNotify={setToast} />
          )}

          {activeTab === "inbox" && (
            <AdminInboxPanel
              onNotify={setToast}
              onMutated={() => void refreshOverview()}
            />
          )}
        </main>
      </div>

      {commandOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin Studio Command Palette"
          className="fixed inset-0 z-50 flex items-start justify-center bg-canvas/75 backdrop-blur-sm p-4 pt-20"
          onClick={() => setCommandOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-ink/15 bg-surface shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-ink/10 px-4 py-3">
              <Search className="h-4 w-4 text-accent" aria-hidden="true" />
              <input
                autoFocus
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-subtle focus:outline-none"
                placeholder="Jump to any Admin module..."
                value={commandFilter}
                onChange={(e) => setCommandFilter(e.target.value)}
              />
              <kbd className="rounded border border-ink/15 px-1.5 py-0.5 font-mono text-[10px] text-subtle">
                ESC
              </kbd>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              {NAV_TABS.filter(
                (t) =>
                  !commandFilter.trim() ||
                  t.label.toLowerCase().includes(commandFilter.toLowerCase())
              ).map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setCommandOpen(false);
                      setCommandFilter("");
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs text-ink hover:bg-panel"
                  >
                    <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-ink/12 bg-surface p-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
        {label}
      </p>
      <p
        className={cn(
          "mt-2 font-display text-2xl font-bold",
          accent ? "text-accent" : "text-ink"
        )}
      >
        {value}
      </p>
    </div>
  );
}
