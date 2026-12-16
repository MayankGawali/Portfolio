'use client';

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type ThemeMode = "dark" | "light";

type ThemeContextValue = {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const THEME_STORAGE_KEY = "portfolio-theme";

export function applyTheme(mode: ThemeMode) {
  document.documentElement.setAttribute("data-theme", mode);
}

function getThemeSnapshot(): ThemeMode {
  const current = document.documentElement.getAttribute("data-theme");
  return current === "light" ? "light" : "dark";
}

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  window.addEventListener("storage", callback);
  return () => {
    observer.disconnect();
    window.removeEventListener("storage", callback);
  };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore<ThemeMode>(
    subscribeTheme,
    getThemeSnapshot,
    () => "dark"
  );

  const setTheme = useCallback((mode: ThemeMode) => {
    applyTheme(mode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Storage may be blocked; theme still applies for this session.
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(getThemeSnapshot() === "light" ? "dark" : "light");
  }, [setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}

/* Serialized by the root layout so the correct palette paints before React hydrates. */
export const THEME_BOOTSTRAP_SCRIPT = "(function(){try{var m=localStorage.getItem(\"portfolio-theme\");if(!m){m=window.matchMedia(\"(prefers-color-scheme: light)\").matches?\"light\":\"dark\";}var r=document.documentElement;r.setAttribute(\"data-theme\",m);}catch(e){document.documentElement.setAttribute(\"data-theme\",\"dark\");}})();";