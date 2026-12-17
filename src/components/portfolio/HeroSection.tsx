'use client';

import { ArrowDown, ArrowUpRight, Download, Mail, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import BlurText from "@/components/react-bits/BlurText";
import DecryptedText from "@/components/react-bits/DecryptedText";
import Magnet from "@/components/react-bits/Magnet";
import ScrollVelocity from "@/components/react-bits/ScrollVelocity";
import { HeroOrbitalWrapper } from "@/components/portfolio/HeroOrbitalWrapper";
import { usePortfolioExperience } from "@/lib/experience-context";
import {
  GitHubIcon,
  LinkedInIcon,
  RenderIcon,
} from "@/components/portfolio/IconMapper";

export type HeroSocialLink = {
  id: string;
  platform: string;
  label: string;
  url: string;
  iconKey: string;
};

export function HeroSection({
  heroBadge,
  heroName,
  heroRole,
  heroIntro,
  heroPhilosophy,
  availabilityText,
  availabilityOpen,
  socialLinks,
  hasPublishedResume,
}: {
  heroBadge: string;
  heroName: string;
  heroRole: string;
  heroIntro: string;
  heroPhilosophy: string;
  availabilityText: string;
  availabilityOpen: boolean;
  socialLinks: HeroSocialLink[];
  hasPublishedResume: boolean;
}) {
  const { setNovaOpen, prefs } = usePortfolioExperience();
  const prefersReduced = useReducedMotion();
  const [focusIdx, setFocusIdx] = useState(0);
  const focusPillars = [
    "Full-Stack Systems Architecture",
    "Interactive UI & Motion Craft",
    "Deterministic AI & Verification",
  ];

  useEffect(() => {
    if (prefersReduced || prefs.motionLevel === "reduced") return;
    const id = window.setInterval(() => {
      setFocusIdx((prev) => (prev + 1) % focusPillars.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [prefersReduced, prefs.motionLevel, focusPillars.length]);

  const githubLink = socialLinks.find((s) =>
    s.platform.toLowerCase().includes("github")
  );
  const linkedinLink = socialLinks.find((s) =>
    s.platform.toLowerCase().includes("linkedin")
  );

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-architectural-grid pt-28 pb-12 sm:pt-32 lg:pt-36"
    >
      {/* Pre-baked radial atmospheric lighting (no expensive blur filter) */}
      <div
        className="pointer-events-none absolute -top-32 left-1/4 h-[520px] w-[520px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--accent) 13%, transparent) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/3 right-0 h-[400px] w-[400px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--accent-warm) 10%, transparent) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full border border-ink/12 bg-surface/90 px-3.5 py-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  availabilityOpen ? "bg-accent" : "bg-warm"
                }`}
                aria-hidden="true"
              />
              <DecryptedText
                text={heroBadge}
                animateOn="view"
                speed={35}
                maxIterations={8}
                className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase"
                encryptedClassName="font-mono text-[11px] tracking-[0.18em] text-subtle uppercase"
              />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs sm:text-sm tracking-[0.2em] text-muted uppercase">
                <span>00 {"//"} {heroRole}</span>
                <span className="text-subtle" aria-hidden="true">·</span>
                <span className="text-accent">{focusPillars[focusIdx]}</span>
              </div>
              <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl lg:text-7xl leading-[0.98]">
                <BlurText
                  text={heroName}
                  delay={65}
                  animateBy="words"
                  direction="bottom"
                  effect="focus"
                  trigger="load"
                  className="inline-flex flex-wrap gap-x-[0.26em] text-ink"
                />
              </h1>
            </div>

            <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-ink/90">
              {heroIntro}
            </p>

            <blockquote className="max-w-2xl border-l-2 border-accent/60 pl-4 py-1 text-sm sm:text-base leading-relaxed text-muted">
              <span className="block font-mono text-[10px] tracking-[0.2em] text-accent/80 uppercase mb-1">
                Engineering Philosophy
              </span>
              {heroPhilosophy}
            </blockquote>

            {/* Primary & Social Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Magnet padding={40} magnetStrength={0.3} maxOffset={12}>
                <Link
                  href="/projects"
                  data-cursor="project"
                  data-cursor-label="EXPLORE WORK"
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 font-mono text-xs font-semibold tracking-wider text-canvas uppercase transition-transform hover:brightness-110 active:scale-[0.98]"
                >
                  <span>View Projects</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Magnet>

              <button
                type="button"
                onClick={() => setNovaOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-accent/45 bg-accent/10 px-4 py-3 font-mono text-xs font-medium tracking-wider text-accent uppercase transition-colors hover:bg-accent/20"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Ask NOVA</span>
              </button>

              <Link
                href="/contact"
                data-cursor="link"
                data-cursor-label="CONNECT"
                className="inline-flex items-center gap-2 rounded-lg border border-warm/45 bg-warm/10 px-4 py-3 font-mono text-xs font-medium tracking-wider text-warm uppercase transition-colors hover:bg-warm/20"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Contact</span>
              </Link>

              {hasPublishedResume && (
                <Magnet padding={35} magnetStrength={0.25} maxOffset={10}>
                  <a
                    href="/api/resume/download"
                    className="inline-flex items-center gap-2 rounded-lg border border-ink/20 bg-surface px-5 py-3 font-mono text-xs font-medium tracking-wider text-ink uppercase transition-colors hover:border-accent/60 hover:text-accent"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download Resume</span>
                  </a>
                </Magnet>
              )}

              {githubLink && (
                <a
                  href={githubLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-ink/12 bg-surface/70 px-4 py-3 font-mono text-xs text-muted transition-colors hover:border-ink/30 hover:text-ink"
                >
                  <GitHubIcon className="h-4 w-4" />
                  <span>GitHub</span>
                </a>
              )}

              {linkedinLink && (
                <a
                  href={linkedinLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-ink/12 bg-surface/70 px-4 py-3 font-mono text-xs text-muted transition-colors hover:border-ink/30 hover:text-ink"
                >
                  <LinkedInIcon className="h-4 w-4" />
                  <span>LinkedIn</span>
                </a>
              )}

              {socialLinks
                .filter(
                  (s) =>
                    s.id !== githubLink?.id && s.id !== linkedinLink?.id
                )
                .map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-ink/12 bg-surface/70 px-3.5 py-3 font-mono text-xs text-muted transition-colors hover:border-ink/30 hover:text-ink"
                  >
                    <RenderIcon iconKey={s.iconKey} className="h-4 w-4" />
                    <span>{s.platform}</span>
                  </a>
                ))}
            </div>

            <div className="pt-2 flex items-center gap-3 text-xs font-mono text-subtle">
              <span>{availabilityText}</span>
            </div>
          </div>

          {/* Right Signature Visual Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <HeroOrbitalWrapper />
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <div className="mt-12 flex items-center justify-between border-t border-ink/10 pt-5">
          <a
            href="#home-overview"
            className="group inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.2em] text-muted uppercase hover:text-accent transition-colors"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-ink/15 group-hover:border-accent/60">
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span>Scroll to explore architecture &amp; work</span>
          </a>
          <span className="hidden sm:inline font-mono text-[11px] tracking-[0.18em] text-subtle">
            SYSTEMS // INTERACTION // FULL-STACK
          </span>
        </div>
      </div>

      {/* Subtle React Bits ScrollVelocity Architectural Ribbon */}
      <div className="mt-10 border-y border-ink/10 bg-surface/50 py-3">
        <ScrollVelocity
          texts={[
            "FULL-STACK ARCHITECTURE  •  SYSTEMS DESIGN  •  INTERACTIVE UI  •  TYPE-SAFE APIS  •  WEB PERFORMANCE  •",
          ]}
          velocity={28}
          numCopies={4}
          className="font-mono text-xs tracking-[0.24em] text-subtle uppercase"
        />
      </div>
    </section>
  );
}
