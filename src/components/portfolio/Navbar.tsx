'use client';

import { motion, useScroll, useSpring } from "motion/react";
import { Lock, Menu, Moon, MousePointer2, Search, SlidersHorizontal, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { usePortfolioExperience } from "@/lib/experience-context";
import { useTheme } from "@/lib/theme-context";
import { cn } from "@/lib/utils";

export const PRIMARY_NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Skills", href: "/skills" },
  { label: "Experience", href: "/experience" },
  { label: "Education", href: "/education" },
  { label: "Resume", href: "/resume" },
  { label: "Contact", href: "/contact" },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar({
  brandName,
  availabilityOpen,
  announcementText,
  announcementActive,
}: {
  brandName: string;
  availabilityOpen: boolean;
  announcementText?: string | null;
  announcementActive?: boolean;
}) {
  const pathname = usePathname();
  const { cursorEnabled, toggleCursor, setCommandOpen, setSettingsOpen } =
    usePortfolioExperience();
  const { theme, toggleTheme } = useTheme();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "page_view", path: pathname }),
    }).catch(() => {});
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const initials = brandName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-canvas/90 backdrop-blur-xl border-b border-ink/10"
          : "bg-canvas/60 backdrop-blur-md border-b border-ink/5"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        <Link
          href="/"
          className="group flex items-center gap-3 text-ink focus-visible:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink/15 bg-surface font-mono text-xs font-semibold tracking-wider text-accent transition-colors group-hover:border-accent/60">
            {initials || "FS"}
          </span>
          <span className="hidden sm:flex flex-col">
            <span className="font-display text-sm font-semibold tracking-tight leading-none">
              {brandName}
            </span>
            <span className="mt-1 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  availabilityOpen ? "bg-accent animate-pulse" : "bg-subtle"
                )}
              />
              {availabilityOpen ? "Open for work" : "Studio mode"}
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-md px-3 py-1.5 font-mono text-xs tracking-wide transition-colors",
                  active
                    ? "text-accent"
                    : "text-muted hover:bg-ink/5 hover:text-ink"
                )}
              >
                <span className="relative z-10">{item.label}</span>
                {active && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-md border border-accent/35 bg-accent/10"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Open smart search and navigation palette"
            title="Smart Search (Ctrl+K)"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-ink/12 bg-surface/80 px-2.5 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-accent/40 hover:text-ink"
          >
            <Search className="h-3 w-3 text-accent" aria-hidden="true" />
            <span className="hidden xl:inline">Search</span>
            <kbd className="rounded border border-ink/15 px-1 text-[9px] text-subtle">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleCursor}
            aria-pressed={cursorEnabled}
            aria-label={cursorEnabled ? "Disable custom cursor effects" : "Enable custom cursor effects"}
            title={cursorEnabled ? "Cursor FX On" : "Cursor FX Off"}
            className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-md border border-ink/12 bg-surface/80 text-muted transition-colors hover:border-accent/40 hover:text-accent"
          >
            <MousePointer2
              className={cn("h-3.5 w-3.5", cursorEnabled ? "text-accent" : "text-subtle")}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open Experience and Cursor Studio settings"
            title="Experience & Cursor Studio (Ctrl/Cmd + ,)"
            className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-md border border-ink/12 bg-surface/80 text-muted transition-colors hover:border-accent/40 hover:text-accent"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark"
                ? "Switch to light theme"
                : "Switch to dark theme"
            }
            title={theme === "dark" ? "Light Mode" : "Dark Mode"}
            className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-md border border-ink/12 bg-surface/80 text-muted transition-colors hover:border-accent/40 hover:text-accent"
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-ink/12 bg-surface/80 px-3 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-accent/40 hover:text-ink"
            title="Admin Studio"
          >
            <Lock className="h-3 w-3 text-accent" aria-hidden="true" />
            <span>Studio</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-ink/15 bg-surface text-ink lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Scroll telemetry progress line */}
      <motion.div
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-accent via-accent/70 to-warm"
        aria-hidden="true"
      />

      {announcementActive && announcementText && (
        <div className="border-b border-accent/25 bg-accent/10 px-4 py-1.5 text-center font-mono text-[11px] text-accent">
          {announcementText}
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-label="Mobile navigation"
          className="border-b border-ink/10 bg-canvas/95 backdrop-blur-xl px-4 py-5 lg:hidden"
        >
          <nav className="grid grid-cols-2 gap-2">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = isRouteActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg border px-3 py-2.5 font-mono text-xs transition-colors",
                    active
                      ? "border-accent/60 bg-accent/12 text-accent"
                      : "border-ink/10 bg-surface text-ink hover:border-accent/40"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="col-span-2 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-ink/12 bg-surface px-2.5 py-2.5 font-mono text-[11px] text-ink hover:border-accent/40"
              >
                {theme === "dark" ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>Dark</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setSettingsOpen(true);
                }}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-ink/12 bg-surface px-2.5 py-2.5 font-mono text-[11px] text-ink hover:border-accent/40"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>Studio FX</span>
              </button>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-accent/30 bg-accent/10 px-2.5 py-2.5 font-mono text-[11px] text-accent"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Admin</span>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
