'use client';

import { ArrowUp } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { RenderIcon } from "@/components/portfolio/IconMapper";
import type { HeroSocialLink } from "@/components/portfolio/HeroSection";
import { PRIMARY_NAV_ITEMS } from "@/components/portfolio/Navbar";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function Footer({
  heroName,
  heroRole,
  contactEmail,
  socialLinks,
}: {
  heroName: string;
  heroRole: string;
  contactEmail: string | null;
  socialLinks: HeroSocialLink[];
}) {
  const pathname = usePathname();
  const year = useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => 2026
  );

  return (
    <footer className="border-t border-ink/10 bg-surface/60 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-5 space-y-2">
            <Link
              href="/"
              className="inline-block font-display text-2xl font-bold text-ink hover:text-accent transition-colors"
            >
              {heroName}
            </Link>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              {heroRole}
            </p>
            {contactEmail && (
              <a
                href={`mailto:${contactEmail}`}
                className="inline-block text-sm text-muted hover:text-ink"
              >
                {contactEmail}
              </a>
            )}
          </div>

          <nav
            aria-label="Footer navigation"
            className="md:col-span-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-muted"
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "transition-colors hover:text-ink",
                    active && "text-accent"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="md:col-span-3 flex items-center justify-start md:justify-end gap-2">
            {socialLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink/12 bg-canvas text-muted transition-colors hover:border-accent/50 hover:text-accent"
              >
                <RenderIcon iconKey={link.iconKey} className="h-4 w-4" />
              </a>
            ))}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Back to top"
              className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-panel px-3 py-2 font-mono text-xs text-ink hover:border-accent/50 hover:text-accent"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Top</span>
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-ink/8 pt-6 font-mono text-[11px] text-subtle">
          <p>
            © {year} {heroName}. Engineered with Next.js, PostgreSQL, Prisma &amp;
            Motion.
          </p>
          <p>Obsidian Editorial Architecture</p>
        </div>
      </div>
    </footer>
  );
}
