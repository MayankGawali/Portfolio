'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { playUiSound, type UiSoundKind } from "@/lib/sound-fx";

export type VisitorRoleLens =
  | "all"
  | "leader"
  | "recruiter"
  | "frontend"
  | "backend"
  | "creative";

export type CursorStyleId =
  | "classic"
  | "minimal-dot"
  | "dot-ring"
  | "magnetic"
  | "spotlight"
  | "crosshair"
  | "trail"
  | "premium";

export type AccentPreset = "teal" | "cyan" | "amber" | "emerald" | "violet";
export type MotionLevel = "full" | "subtle" | "reduced";
export type InterfaceDensity = "comfortable" | "compact";

export type ExperiencePreferences = {
  cursorStyle: CursorStyleId;
  cursorSize: number;
  cursorIntensity: number;
  cursorTrail: boolean;
  cursorMagnetic: boolean;
  spotlightIntensity: number;
  accentPreset: AccentPreset;
  motionLevel: MotionLevel;
  soundEnabled: boolean;
  bgEffectsEnabled: boolean;
  effects3dEnabled: boolean;
  readingMode: boolean;
  density: InterfaceDensity;
};

export const DEFAULT_EXPERIENCE_PREFS: ExperiencePreferences = {
  cursorStyle: "premium",
  cursorSize: 1,
  cursorIntensity: 1,
  cursorTrail: true,
  cursorMagnetic: true,
  spotlightIntensity: 0.65,
  accentPreset: "teal",
  motionLevel: "full",
  soundEnabled: false,
  bgEffectsEnabled: true,
  effects3dEnabled: true,
  readingMode: false,
  density: "comfortable",
};

type ExperienceContextValue = {
  prefs: ExperiencePreferences;
  updatePref: <K extends keyof ExperiencePreferences>(
    key: K,
    value: ExperiencePreferences[K]
  ) => void;
  resetExperienceSettings: () => void;
  restoreNativeCursor: () => void;
  triggerSound: (kind?: UiSoundKind) => void;

  // Backward-compatible cursor & AI controls
  cursorEnabled: boolean;
  setCursorEnabled: (enabled: boolean) => void;
  toggleCursor: () => void;
  roleLens: VisitorRoleLens;
  setRoleLens: (lens: VisitorRoleLens) => void;
  novaOpen: boolean;
  setNovaOpen: (open: boolean) => void;
  novaSeedPrompt: string | null;
  novaProjectSlug: string | null;
  openNovaWithQuery: (prompt: string, projectSlug?: string) => void;
  clearNovaSeed: () => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  compareSlugs: string[];
  toggleCompareSlug: (slug: string) => void;
  clearCompare: () => void;
};

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

const PREFS_STORAGE_KEY = "portfolio-experience-prefs-v2";
const LEGACY_CURSOR_STORAGE_KEY = "portfolio-cursor-fx";
const LENS_STORAGE_KEY = "portfolio-role-lens";

const VALID_CURSORS = new Set<CursorStyleId>([
  "classic",
  "minimal-dot",
  "dot-ring",
  "magnetic",
  "spotlight",
  "crosshair",
  "trail",
  "premium",
]);

function syncDocumentPreferences(prefs: ExperiencePreferences) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-accent", prefs.accentPreset);
  root.setAttribute("data-motion", prefs.motionLevel);
  root.setAttribute("data-density", prefs.density);
  root.setAttribute("data-reading", prefs.readingMode ? "true" : "false");
  root.setAttribute("data-bg-fx", prefs.bgEffectsEnabled ? "true" : "false");
}

export function PortfolioExperienceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [prefs, setPrefs] = useState<ExperiencePreferences>(
    DEFAULT_EXPERIENCE_PREFS
  );
  const [roleLens, setRoleLensState] = useState<VisitorRoleLens>("all");
  const [novaOpen, setNovaOpen] = useState(false);
  const [novaSeedPrompt, setNovaSeedPrompt] = useState<string | null>(null);
  const [novaProjectSlug, setNovaProjectSlug] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        let nextPrefs = { ...DEFAULT_EXPERIENCE_PREFS };
        const rawPrefs = window.localStorage.getItem(PREFS_STORAGE_KEY);
        if (rawPrefs) {
          const parsed = JSON.parse(rawPrefs) as Partial<ExperiencePreferences>;
          nextPrefs = {
            ...nextPrefs,
            ...parsed,
            cursorStyle:
              parsed.cursorStyle && VALID_CURSORS.has(parsed.cursorStyle)
                ? parsed.cursorStyle
                : nextPrefs.cursorStyle,
            cursorSize:
              typeof parsed.cursorSize === "number"
                ? Math.min(1.5, Math.max(0.75, parsed.cursorSize))
                : nextPrefs.cursorSize,
            cursorIntensity:
              typeof parsed.cursorIntensity === "number"
                ? Math.min(1.5, Math.max(0.25, parsed.cursorIntensity))
                : nextPrefs.cursorIntensity,
            spotlightIntensity:
              typeof parsed.spotlightIntensity === "number"
                ? Math.min(1, Math.max(0, parsed.spotlightIntensity))
                : nextPrefs.spotlightIntensity,
          };
        } else if (
          window.localStorage.getItem(LEGACY_CURSOR_STORAGE_KEY) === "false"
        ) {
          nextPrefs.cursorStyle = "classic";
        }

        setPrefs(nextPrefs);
        syncDocumentPreferences(nextPrefs);

        const savedLens = window.localStorage.getItem(
          LENS_STORAGE_KEY
        ) as VisitorRoleLens | null;
        if (
          savedLens &&
          ["all", "leader", "recruiter", "frontend", "backend", "creative"].includes(
            savedLens
          )
        ) {
          setRoleLensState(savedLens);
        }
      } catch {
        syncDocumentPreferences(DEFAULT_EXPERIENCE_PREFS);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    syncDocumentPreferences(prefs);
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
      window.localStorage.setItem(
        LEGACY_CURSOR_STORAGE_KEY,
        String(prefs.cursorStyle !== "classic")
      );
    } catch {
      // Ignore storage failures
    }
  }, [prefs]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInAdmin = window.location.pathname.startsWith("/admin");
      if (isInAdmin) return;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT"
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key === ",") {
        e.preventDefault();
        setSettingsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const triggerSound = useCallback(
    (kind: UiSoundKind = "click") => {
      if (prefs.soundEnabled) {
        playUiSound(kind);
      }
    },
    [prefs.soundEnabled]
  );

  const updatePref = useCallback(
    <K extends keyof ExperiencePreferences>(
      key: K,
      value: ExperiencePreferences[K]
    ) => {
      setPrefs((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetExperienceSettings = useCallback(() => {
    setPrefs(DEFAULT_EXPERIENCE_PREFS);
  }, []);

  const restoreNativeCursor = useCallback(() => {
    setPrefs((prev) => ({ ...prev, cursorStyle: "classic" }));
  }, []);

  const cursorEnabled = prefs.cursorStyle !== "classic";

  const setCursorEnabled = useCallback((enabled: boolean) => {
    setPrefs((prev) => ({
      ...prev,
      cursorStyle: enabled
        ? prev.cursorStyle === "classic"
          ? "premium"
          : prev.cursorStyle
        : "classic",
    }));
  }, []);

  const toggleCursor = useCallback(() => {
    setCursorEnabled(!cursorEnabled);
  }, [cursorEnabled, setCursorEnabled]);

  const setRoleLens = useCallback((lens: VisitorRoleLens) => {
    setRoleLensState(lens);
    try {
      window.localStorage.setItem(LENS_STORAGE_KEY, lens);
    } catch {
      // Ignore
    }
  }, []);

  const openNovaWithQuery = useCallback(
    (prompt: string, projectSlug?: string) => {
      setNovaSeedPrompt(prompt);
      setNovaProjectSlug(projectSlug ?? null);
      setNovaOpen(true);
    },
    []
  );

  const clearNovaSeed = useCallback(() => {
    setNovaSeedPrompt(null);
    setNovaProjectSlug(null);
  }, []);

  const toggleCompareSlug = useCallback((slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 2) return [prev[1], slug];
      return [...prev, slug];
    });
  }, []);

  const clearCompare = useCallback(() => setCompareSlugs([]), []);

  return (
    <ExperienceContext.Provider
      value={{
        prefs,
        updatePref,
        resetExperienceSettings,
        restoreNativeCursor,
        triggerSound,
        cursorEnabled,
        setCursorEnabled,
        toggleCursor,
        roleLens,
        setRoleLens,
        novaOpen,
        setNovaOpen,
        novaSeedPrompt,
        novaProjectSlug,
        openNovaWithQuery,
        clearNovaSeed,
        commandOpen,
        setCommandOpen,
        settingsOpen,
        setSettingsOpen,
        compareSlugs,
        toggleCompareSlug,
        clearCompare,
      }}
    >
      {children}
    </ExperienceContext.Provider>
  );
}

export function usePortfolioExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error(
      "usePortfolioExperience must be used inside PortfolioExperienceProvider"
    );
  }
  return ctx;
}
