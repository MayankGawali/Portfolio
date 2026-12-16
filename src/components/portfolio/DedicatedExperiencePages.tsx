'use client';

import {
  ArrowUpRight,
  Award,
  Briefcase,
  GraduationCap,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
} from "@/components/portfolio/ExperienceSection";
import { formatDateRange } from "@/lib/utils";

export function ExperienceTimelineView({
  entries,
}: {
  entries: ExperienceItem[];
}) {
  const workEntries = entries.filter(
    (e) => e.kind === "EXPERIENCE" || e.kind === "INTERNSHIP"
  );

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {workEntries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink/15 bg-surface/50 p-10 sm:p-14 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-ink/12 bg-panel text-accent">
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-bold text-ink">
              Experience Timeline Pending Publication
            </h2>
            <p className="mx-auto max-w-lg text-sm text-muted">
              No professional roles or internships have been published yet. Add
              and publish authentic experience entries from{" "}
              <Link href="/admin" className="text-accent underline">
                Admin Studio
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="relative border-l border-ink/15 pl-6 sm:pl-10 space-y-10">
            {workEntries.map((item, index) => (
              <article key={item.id} className="relative">
                {/* Timeline Node */}
                <span
                  className="absolute -left-[31px] sm:-left-[47px] top-6 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-accent bg-canvas"
                  aria-hidden="true"
                />

                <SpotlightCard
                  spotlightColor="#38e8c6"
                  intensity={0.12}
                  className="rounded-2xl border border-ink/12 bg-surface/85 p-6 sm:p-8 space-y-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <span className="text-subtle">{"//"}</span>
                        <span>{item.kind}</span>
                      </div>
                      <h2 className="font-display text-2xl font-bold text-ink">
                        {item.roleTitle}
                      </h2>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-warm">
                        <span>{item.organization}</span>
                        {item.location && (
                          <span className="inline-flex items-center gap-1 text-xs text-muted">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {item.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="rounded-lg border border-ink/12 bg-canvas px-3.5 py-1.5 font-mono text-xs text-ink">
                      {formatDateRange(
                        item.startDate,
                        item.endDate,
                        item.isCurrent
                      )}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base leading-relaxed text-muted whitespace-pre-line">
                    {item.summary}
                  </p>

                  {item.highlights.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                        Responsibilities &amp; Contributions
                      </h3>
                      <ul className="space-y-2 text-sm text-ink/90 list-disc pl-5">
                        {item.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    {item.techUsed.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.techUsed.map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-ink/10 bg-canvas px-2.5 py-1 font-mono text-[11px] text-muted"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
                      >
                        <span>Organization</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </SpotlightCard>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function EducationAndCredentialsView({
  education,
  certifications,
  achievements,
}: {
  education: EducationItem[];
  certifications: CertificationItem[];
  achievements: ExperienceItem[];
}) {
  const total =
    education.length + certifications.length + achievements.length;

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        {total === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink/15 bg-surface/50 p-10 sm:p-14 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-ink/12 bg-panel text-accent">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-bold text-ink">
              Education &amp; Certifications Pending Publication
            </h2>
            <p className="mx-auto max-w-lg text-sm text-muted">
              No academic records, certifications, or achievements are currently
              published. Manage verified credentials in{" "}
              <Link href="/admin" className="text-accent underline">
                Admin Studio
              </Link>
              .
            </p>
          </div>
        ) : (
          <>
            {/* Academic Background */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-accent">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                <span>Academic Background ({education.length})</span>
              </div>

              {education.length === 0 ? (
                <p className="rounded-xl border border-dashed border-ink/12 p-6 font-mono text-xs text-subtle">
                  No published education entries yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {education.map((edu) => (
                    <SpotlightCard
                      key={edu.id}
                      spotlightColor="#38e8c6"
                      intensity={0.12}
                      className="rounded-2xl border border-ink/12 bg-surface/85 p-6 sm:p-7 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="font-display text-xl font-bold text-ink">
                            {edu.degree}
                          </h2>
                          {edu.fieldOfStudy && (
                            <p className="text-sm text-accent">
                              {edu.fieldOfStudy}
                            </p>
                          )}
                          <p className="mt-1 text-sm text-warm">
                            {edu.institution}
                            {edu.location ? ` · ${edu.location}` : ""}
                          </p>
                        </div>
                        <span className="rounded-md border border-ink/10 bg-canvas px-3 py-1 font-mono text-xs text-muted">
                          {formatDateRange(
                            edu.startDate,
                            edu.endDate,
                            edu.isCurrent
                          )}
                        </span>
                      </div>

                      {edu.summary && (
                        <p className="text-sm leading-relaxed text-muted">
                          {edu.summary}
                        </p>
                      )}

                      {edu.highlights.length > 0 && (
                        <ul className="space-y-1.5 text-sm text-ink/85 list-disc pl-5">
                          {edu.highlights.map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                        </ul>
                      )}
                    </SpotlightCard>
                  ))}
                </div>
              )}
            </div>

            {/* Certifications */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-warm">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Certifications &amp; Courses ({certifications.length})</span>
              </div>

              {certifications.length === 0 ? (
                <p className="rounded-xl border border-dashed border-ink/12 p-6 font-mono text-xs text-subtle">
                  No published certifications yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {certifications.map((cert) => (
                    <article
                      key={cert.id}
                      className="rounded-2xl border border-ink/12 bg-surface/80 p-6 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-warm">
                          {cert.issuer}
                        </span>
                        <h3 className="font-display text-lg font-bold text-ink">
                          {cert.title}
                        </h3>
                        {cert.credentialId && (
                          <p className="font-mono text-xs text-subtle">
                            Credential ID: {cert.credentialId}
                          </p>
                        )}
                        {cert.summary && (
                          <p className="text-sm text-muted">{cert.summary}</p>
                        )}
                      </div>
                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
                        >
                          <span>Verify Credential</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Achievements */}
            {achievements.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-accent">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  <span>Honors &amp; Achievements ({achievements.length})</span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {achievements.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-ink/12 bg-surface/80 p-6 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-lg font-bold text-ink">
                            {item.roleTitle}
                          </h3>
                          <p className="text-xs text-warm">
                            {item.organization}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-subtle">
                          {formatDateRange(item.startDate, item.endDate, false)}
                        </span>
                      </div>
                      <p className="text-sm text-muted">{item.summary}</p>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
