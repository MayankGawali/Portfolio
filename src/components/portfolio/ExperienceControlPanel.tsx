'use client';

import {
  BookOpen,
  Box,
  Crosshair,
  Eye,
  LayoutGrid,
  Monitor,
  Moon,
  MousePointer2,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  usePortfolioExperience,
  type AccentPreset,
  type CursorStyleId,
  type MotionLevel,
} from "@/lib/experience-context";
import { useTheme } from "@/lib/theme-context";
import { cn } from "@/lib/utils";

const CURSOR_OPTIONS: Array<{
  id: CursorStyleId;
  name: string;
  desc: string;
}> = [
  { id: "classic", name: "Classic Pointer", desc: "Standard native OS pointer" },
  { id: "minimal-dot", name: "Minimal Dot", desc: "Clean single precision dot" },
  { id: "dot-ring", name: "Dot + Ring", desc: "Precision core with outer halo" },
  { id: "magnetic", name: "Magnetic Cursor", desc: "Snaps smoothly onto targets" },
  { id: "spotlight", name: "Spotlight Cursor", desc: "Soft radial pointer light" },
  { id: "crosshair", name: "Crosshair Cursor", desc: "Technical reticle coordinates" },
  { id: "trail", name: "Trail Cursor", desc: "Fluid decaying motion wake" },
  { id: "premium", name: "Premium Custom", desc: "Signature adaptive studio FX" },
];

const ACCENT_OPTIONS: Array<{
  id: AccentPreset;
  label: string;
  swatch: string;
}> = [
  { id: "teal", label: "Teal Studio", swatch: "#38e8c6" },
  { id: "cyan", label: "Electric Cyan", swatch: "#38bdf8" },
  { id: "amber", label: "Warm Gold", swatch: "#e5b567" },
  { id: "emerald", label: "Emerald", swatch: "#34d399" },
  { id: "violet", label: "Violet", swatch: "#a78bfa" },
];

export function ExperienceControlPanel() {
  const {
    prefs,
    updatePref,
    resetExperienceSettings,
    restoreNativeCursor,
    triggerSound,
    settingsOpen,
    setSettingsOpen,
  } = usePortfolioExperience();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState<"cursor" | "appearance">("cursor");

  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSettingsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settingsOpen, setSettingsOpen]);

  if (!settingsOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Experience and Cursor Studio Settings"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-canvas/75 backdrop-blur-md p-4"
      onClick={() => setSettingsOpen(false)}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-ink/15 bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink/10 bg-canvas/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/40 bg-accent/10 text-accent">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-ink leading-none">
                Experience &amp; Cursor Studio
              </h2>
              <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                Personalize pointer, theme, motion &amp; reading comfort · Ctrl/Cmd + ,
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            aria-label="Close Experience Studio"
            className="rounded-lg border border-ink/12 p-1.5 text-muted hover:border-accent/40 hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex items-center justify-between gap-3 border-b border-ink/10 bg-panel/40 px-5 py-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                triggerSound("click");
                setTab("cursor");
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors",
                tab === "cursor"
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-ink/12 bg-surface text-muted hover:text-ink"
              )}
            >
              <MousePointer2 className="h-3.5 w-3.5" aria-hidden="true" />
              Cursor Studio (8 Styles)
            </button>
            <button
              type="button"
              onClick={() => {
                triggerSound("click");
                setTab("appearance");
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors",
                tab === "appearance"
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-ink/12 bg-surface text-muted hover:text-ink"
              )}
            >
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              Appearance &amp; Accessibility
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerSound("toggle");
              resetExperienceSettings();
            }}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted hover:text-accent"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span className="hidden sm:inline">Reset Defaults</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {tab === "cursor" ? (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
                    Select Pointer Style
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      triggerSound("toggle");
                      restoreNativeCursor();
                    }}
                    className="rounded-md border border-ink/15 bg-panel px-2.5 py-1 font-mono text-[11px] text-ink hover:border-accent/50"
                  >
                    Restore Native Cursor
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {CURSOR_OPTIONS.map((opt) => {
                    const active = prefs.cursorStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          triggerSound("toggle");
                          updatePref("cursorStyle", opt.id);
                        }}
                        className={cn(
                          "rounded-xl border p-3 text-left transition-all",
                          active
                            ? "border-accent bg-accent/12 text-ink"
                            : "border-ink/12 bg-panel/60 text-muted hover:border-ink/30 hover:text-ink"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-xs font-bold">
                            {opt.name}
                          </span>
                          {opt.id === "crosshair" && (
                            <Crosshair className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                          )}
                          {opt.id === "premium" && (
                            <Sparkles className="h-3.5 w-3.5 text-warm" aria-hidden="true" />
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-subtle">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Live Preview Pad */}
              <div className="rounded-xl border border-ink/12 bg-canvas/70 p-4 space-y-3">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
                  <span>Interactive Cursor Preview Surface (Desktop Fine Pointer)</span>
                  <span className="text-accent">Active: {prefs.cursorStyle}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    data-cursor="project"
                    data-cursor-label="VIEW"
                    className="rounded-lg border border-ink/15 bg-surface px-3.5 py-2 font-mono text-xs text-ink"
                  >
                    Hover: Project (VIEW)
                  </span>
                  <span
                    data-cursor="image"
                    data-cursor-label="EXPLORE"
                    className="rounded-lg border border-ink/15 bg-surface px-3.5 py-2 font-mono text-xs text-ink"
                  >
                    Hover: Visual (EXPLORE)
                  </span>
                  <span
                    data-cursor="drag"
                    data-cursor-label="DRAG"
                    className="rounded-lg border border-ink/15 bg-surface px-3.5 py-2 font-mono text-xs text-ink"
                  >
                    Hover: Interactive (DRAG)
                  </span>
                  <button
                    type="button"
                    onClick={() => triggerSound("click")}
                    className="rounded-lg border border-accent/40 bg-accent/10 px-3.5 py-2 font-mono text-xs text-accent"
                  >
                    Test Magnetic Button
                  </button>
                </div>
              </div>

              {/* Tuning Sliders & Toggles */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="rounded-xl border border-ink/12 bg-panel/50 p-3.5 space-y-2">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-muted">Cursor Size</span>
                    <span className="text-accent">
                      {Math.round(prefs.cursorSize * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.75}
                    max={1.5}
                    step={0.05}
                    value={prefs.cursorSize}
                    onChange={(e) =>
                      updatePref("cursorSize", Number(e.target.value))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </label>

                <label className="rounded-xl border border-ink/12 bg-panel/50 p-3.5 space-y-2">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-muted">Animation Intensity</span>
                    <span className="text-accent">
                      {Math.round(prefs.cursorIntensity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.25}
                    max={1.5}
                    step={0.05}
                    value={prefs.cursorIntensity}
                    onChange={(e) =>
                      updatePref("cursorIntensity", Number(e.target.value))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </label>

                <label className="rounded-xl border border-ink/12 bg-panel/50 p-3.5 space-y-2">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-muted">Spotlight Glow</span>
                    <span className="text-accent">
                      {Math.round(prefs.spotlightIntensity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={prefs.spotlightIntensity}
                    onChange={(e) =>
                      updatePref("spotlightIntensity", Number(e.target.value))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={prefs.cursorTrail}
                  onClick={() => {
                    triggerSound("toggle");
                    updatePref("cursorTrail", !prefs.cursorTrail);
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-3.5 text-left text-xs",
                    prefs.cursorTrail
                      ? "border-accent/45 bg-accent/10 text-ink"
                      : "border-ink/12 bg-panel/50 text-muted"
                  )}
                >
                  <span>Pointer Motion Trails (Premium / Trail)</span>
                  <span className="font-mono text-accent">
                    {prefs.cursorTrail ? "ON" : "OFF"}
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={prefs.cursorMagnetic}
                  onClick={() => {
                    triggerSound("toggle");
                    updatePref("cursorMagnetic", !prefs.cursorMagnetic);
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-3.5 text-left text-xs",
                    prefs.cursorMagnetic
                      ? "border-accent/45 bg-accent/10 text-ink"
                      : "border-ink/12 bg-panel/50 text-muted"
                  )}
                >
                  <span>Magnetic Element Attraction</span>
                  <span className="font-mono text-accent">
                    {prefs.cursorMagnetic ? "ON" : "OFF"}
                  </span>
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-6">
              {/* Theme & Accent */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-ink/12 bg-panel/50 p-4 space-y-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                    Color Theme
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        triggerSound("toggle");
                        setTheme("dark");
                      }}
                      className={cn(
                        "inline-flex items-center justify-center gap-2 rounded-lg border py-2 font-mono text-xs",
                        theme === "dark"
                          ? "border-accent bg-accent/15 text-accent"
                          : "border-ink/12 bg-surface text-muted"
                      )}
                    >
                      <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                      Obsidian Dark
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        triggerSound("toggle");
                        setTheme("light");
                      }}
                      className={cn(
                        "inline-flex items-center justify-center gap-2 rounded-lg border py-2 font-mono text-xs",
                        theme === "light"
                          ? "border-accent bg-accent/15 text-accent"
                          : "border-ink/12 bg-surface text-muted"
                      )}
                    >
                      <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                      Ivory Light
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-ink/12 bg-panel/50 p-4 space-y-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                    Accent Color System
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {ACCENT_OPTIONS.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          triggerSound("toggle");
                          updatePref("accentPreset", a.id);
                        }}
                        title={a.label}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px]",
                          prefs.accentPreset === a.id
                            ? "border-accent bg-accent/15 text-ink"
                            : "border-ink/12 bg-surface text-muted"
                        )}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: a.swatch }}
                        />
                        <span>{a.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Motion Level & Density */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-ink/12 bg-panel/50 p-4 space-y-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                    Motion &amp; Reduced-Motion Mode
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(["full", "subtle", "reduced"] as MotionLevel[]).map(
                      (lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => {
                            triggerSound("toggle");
                            updatePref("motionLevel", lvl);
                          }}
                          className={cn(
                            "rounded-lg border py-2 font-mono text-xs capitalize",
                            prefs.motionLevel === lvl
                              ? "border-accent bg-accent/15 text-accent"
                              : "border-ink/12 bg-surface text-muted"
                          )}
                        >
                          {lvl}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-ink/12 bg-panel/50 p-4 space-y-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                    Interface Density
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(["comfortable", "compact"] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          triggerSound("toggle");
                          updatePref("density", d);
                        }}
                        className={cn(
                          "inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 font-mono text-xs capitalize",
                          prefs.density === d
                            ? "border-accent bg-accent/15 text-accent"
                            : "border-ink/12 bg-surface text-muted"
                        )}
                      >
                        <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Feature Toggles */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={prefs.effects3dEnabled}
                  onClick={() => {
                    triggerSound("toggle");
                    updatePref("effects3dEnabled", !prefs.effects3dEnabled);
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-3.5 text-left text-xs",
                    prefs.effects3dEnabled
                      ? "border-accent/45 bg-accent/10 text-ink"
                      : "border-ink/12 bg-panel/50 text-muted"
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <Box className="h-4 w-4 text-accent" aria-hidden="true" />
                    3D WebGL Astrolabe Scene
                  </span>
                  <span className="font-mono text-accent">
                    {prefs.effects3dEnabled ? "ON" : "OFF"}
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={prefs.bgEffectsEnabled}
                  onClick={() => {
                    triggerSound("toggle");
                    updatePref("bgEffectsEnabled", !prefs.bgEffectsEnabled);
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-3.5 text-left text-xs",
                    prefs.bgEffectsEnabled
                      ? "border-accent/45 bg-accent/10 text-ink"
                      : "border-ink/12 bg-panel/50 text-muted"
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <Monitor className="h-4 w-4 text-accent" aria-hidden="true" />
                    Background Grid &amp; Textures
                  </span>
                  <span className="font-mono text-accent">
                    {prefs.bgEffectsEnabled ? "ON" : "OFF"}
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={prefs.readingMode}
                  onClick={() => {
                    triggerSound("toggle");
                    updatePref("readingMode", !prefs.readingMode);
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-3.5 text-left text-xs",
                    prefs.readingMode
                      ? "border-accent/45 bg-accent/10 text-ink"
                      : "border-ink/12 bg-panel/50 text-muted"
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-accent" aria-hidden="true" />
                    Reading-Friendly Typography
                  </span>
                  <span className="font-mono text-accent">
                    {prefs.readingMode ? "ON" : "OFF"}
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={prefs.soundEnabled}
                  onClick={() => {
                    const next = !prefs.soundEnabled;
                    updatePref("soundEnabled", next);
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-3.5 text-left text-xs",
                    prefs.soundEnabled
                      ? "border-accent/45 bg-accent/10 text-ink"
                      : "border-ink/12 bg-panel/50 text-muted"
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    {prefs.soundEnabled ? (
                      <Volume2 className="h-4 w-4 text-accent" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-subtle" aria-hidden="true" />
                    )}
                    Subtle UI Sound Effects
                  </span>
                  <span className="font-mono text-accent">
                    {prefs.soundEnabled ? "ON" : "OFF"}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-ink/10 bg-canvas/60 px-4 py-3 text-xs text-muted">
                <Eye className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  All preferences save locally in your browser without collecting
                  any personal tracking data.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
