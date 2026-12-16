'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type VisitorRoleLens =
  | "all"
  | "leader"
  | "recruiter"
  | "frontend"
  | "backend"
  | "creative";

type ExperienceContextValue = {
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
};

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

const CURSOR_STORAGE_KEY = "portfolio-cursor-fx";
const LENS_STORAGE_KEY = "portfolio-role-lens";

export function PortfolioExperienceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [cursorEnabled, setCursorEnabledState] = useState(true);
  const [roleLens, setRoleLensState] = useState<VisitorRoleLens>("all");
  const [novaOpen, setNovaOpen] = useState(false);
  const [novaSeedPrompt, setNovaSeedPrompt] = useState<string | null>(null);
  const [novaProjectSlug, setNovaProjectSlug] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const savedCursor = window.localStorage.getItem(CURSOR_STORAGE_KEY);
        if (savedCursor === "false") {
          setCursorEnabledState(false);
        }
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
        // Ignore storage access failures in private browsing
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        const target = e.target as HTMLElement | null;
        const isInAdmin = window.location.pathname.startsWith("/admin");
        if (isInAdmin) return; // Admin Studio mounts its own Cmd+K command palette
        if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") return;
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const setCursorEnabled = useCallback((enabled: boolean) => {
    setCursorEnabledState(enabled);
    try {
      window.localStorage.setItem(CURSOR_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore
    }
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

  return (
    <ExperienceContext.Provider
      value={{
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
