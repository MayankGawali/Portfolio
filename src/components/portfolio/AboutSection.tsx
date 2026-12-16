'use client';

import { MapPin, Compass, Cpu, Layers, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { SectionHeader } from "@/components/portfolio/SectionHeader";

export type AboutData = {
  headline: string;
  personalIntro: string;
  developerJourney: string;
  technicalInterests: string;
  problemSolvingPhilosophy: string;
  fullStackCapabilities: string;
  uiUxPhilosophy: string;
  engineeringPrinciples: string[];
  portraitUrl: string | null;
  portraitAlt: string | null;
  location: string | null;
};

export function AboutSection({
  about,
  heroName,
  hideHeader = false,
}: {
  about: AboutData;
  heroName: string;
  hideHeader?: boolean;
}) {
  const initials = heroName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <section id="about" className={hideHeader ? "py-14 sm:py-20" : "py-20 sm:py-28"}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {!hideHeader && (
          <SectionHeader
            index="01"
            eyebrow="IDENTITY & CRAFT"
            title="About the Engineer"
            description={about.headline}
          />
        )}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Portrait Composition */}
          <motion.div
            initial={{ opacity: 0.95, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 lg:sticky lg:top-24"
          >
            <div
              data-cursor="image"
              data-cursor-label="EXPLORE"
              className="relative rounded-2xl border border-ink/12 bg-surface p-4"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-panel border border-ink/8">
                {about.portraitUrl ? (
                  <Image
                    src={about.portraitUrl}
                    alt={about.portraitAlt || `${heroName} portrait`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-architectural-grid">
                    <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-accent/40 bg-canvas/80">
                      <span className="font-display text-3xl font-bold tracking-tight text-accent">
                        {initials || "FS"}
                      </span>
                      <span
                        className="absolute -inset-3 rounded-full border border-dashed border-ink/15"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-muted">
                      Portrait Placeholder
                    </p>
                    <p className="mt-2 max-w-xs text-xs text-subtle leading-relaxed">
                      Upload a portrait photograph in Admin Studio → Profile
                      Photo to replace this editorial plate.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-xs text-muted">
                <span className="text-ink font-medium">{heroName}</span>
                {about.location && (
                  <span className="inline-flex items-center gap-1.5 text-subtle">
                    <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    {about.location}
                  </span>
                )}
              </div>
            </div>

            {/* Engineering Principles */}
            {about.engineeringPrinciples.length > 0 && (
              <div className="mt-6 rounded-2xl border border-ink/10 bg-surface/60 p-6">
                <h3 className="font-mono text-xs tracking-[0.18em] text-accent uppercase mb-4">
                  Core Engineering Principles
                </h3>
                <ul className="space-y-3">
                  {about.engineeringPrinciples.map((principle, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm text-muted leading-relaxed"
                    >
                      <span className="mt-0.5 font-mono text-xs text-accent">
                        0{idx + 1}
                      </span>
                      <span>{principle}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>

          {/* Editorial Narrative Columns */}
          <div className="lg:col-span-7 space-y-8">
            <article className="rounded-2xl border border-ink/10 bg-surface/70 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-accent uppercase">
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Personal Introduction</span>
              </div>
              <p className="text-base sm:text-lg leading-relaxed text-ink/90 whitespace-pre-line">
                {about.personalIntro}
              </p>
            </article>

            <article className="rounded-2xl border border-ink/10 bg-surface/50 p-6 sm:p-8 space-y-4">
              <h3 className="font-mono text-xs tracking-[0.18em] text-warm uppercase">
                Developer Journey
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-muted whitespace-pre-line">
                {about.developerJourney}
              </p>
            </article>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <article className="rounded-2xl border border-ink/10 bg-surface/50 p-6 space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-accent uppercase">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>Full-Stack Capabilities</span>
                </div>
                <p className="text-sm leading-relaxed text-muted whitespace-pre-line">
                  {about.fullStackCapabilities}
                </p>
              </article>

              <article className="rounded-2xl border border-ink/10 bg-surface/50 p-6 space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-accent uppercase">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>UI/UX Philosophy</span>
                </div>
                <p className="text-sm leading-relaxed text-muted whitespace-pre-line">
                  {about.uiUxPhilosophy}
                </p>
              </article>

              <article className="rounded-2xl border border-ink/10 bg-surface/50 p-6 space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-warm uppercase">
                  <Cpu className="h-4 w-4" aria-hidden="true" />
                  <span>Technical Interests</span>
                </div>
                <p className="text-sm leading-relaxed text-muted whitespace-pre-line">
                  {about.technicalInterests}
                </p>
              </article>

              <article className="rounded-2xl border border-ink/10 bg-surface/50 p-6 space-y-3">
                <h3 className="font-mono text-xs tracking-[0.16em] text-warm uppercase">
                  Problem-Solving Philosophy
                </h3>
                <p className="text-sm leading-relaxed text-muted whitespace-pre-line">
                  {about.problemSolvingPhilosophy}
                </p>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
