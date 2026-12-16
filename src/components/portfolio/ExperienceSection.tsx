'use client';

import { useState } from "react";
import { Award, Briefcase, GraduationCap, ArrowUpRight } from "lucide-react";
import { SectionHeader } from "@/components/portfolio/SectionHeader";
import { cn, formatDateRange } from "@/lib/utils";

export type ExperienceItem = {
  id: string;
  kind: "EXPERIENCE" | "INTERNSHIP" | "ACHIEVEMENT";
  roleTitle: string;
  organization: string;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  summary: string;
  highlights: string[];
  techUsed: string[];
  url: string | null;
};

export type EducationItem = {
  id: string;
  degree: string;
  fieldOfStudy: string | null;
  institution: string;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  summary: string | null;
  highlights: string[];
};

export type CertificationItem = {
  id: string;
  title: string;
  issuer: string;
  credentialId: string | null;
  credentialUrl: string | null;
  issuedAt: string | null;
  expiresAt: string | null;
  summary: string | null;
};

export function ExperienceSection({
  experiences,
  education,
  certifications,
}: {
  experiences: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
}) {
  const workAndInternships = experiences.filter(
    (e) => e.kind === "EXPERIENCE" || e.kind === "INTERNSHIP"
  );
  const achievements = experiences.filter((e) => e.kind === "ACHIEVEMENT");

  const tabs = [
    {
      id: "experience" as const,
      label: "Experience & Internships",
      count: workAndInternships.length,
    },
    {
      id: "education" as const,
      label: "Education",
      count: education.length,
    },
    {
      id: "certifications" as const,
      label: "Certifications",
      count: certifications.length,
    },
    {
      id: "achievements" as const,
      label: "Achievements",
      count: achievements.length,
    },
  ];

  const [activeTab, setActiveTab] = useState<
    "experience" | "education" | "certifications" | "achievements"
  >("experience");

  const totalPublished =
    experiences.length + education.length + certifications.length;

  return (
    <section id="experience" className="py-20 sm:py-28 hairline-t">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          index="05"
          eyebrow="CREDENTIALS & LEDGER"
          title="Experience & Education"
          description="Verified professional roles, internships, academic background, certifications, and milestones. Only published entries are shown."
        />

        {totalPublished === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink/15 bg-surface/50 p-10 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-subtle">
              Experience &amp; Credentials Ledger Empty
            </p>
            <p className="mx-auto mt-3 max-w-lg text-sm text-muted">
              No experience, education, or certification records have been
              published yet. Add and publish authentic credentials from the
              Admin Studio Console.
            </p>
          </div>
        ) : (
          <div>
            <div
              role="tablist"
              aria-label="Credentials categories"
              className="mb-8 flex flex-wrap gap-2"
            >
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs transition-colors",
                    activeTab === tab.id
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-ink/12 bg-surface text-muted hover:text-ink"
                  )}
                >
                  <span>{tab.label}</span>
                  <span className="rounded bg-canvas/80 px-1.5 py-0.5 text-[10px]">
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {activeTab === "experience" && (
              <div className="space-y-4">
                {workAndInternships.length === 0 ? (
                  <EmptyTabNotice label="No published professional experience or internship entries yet." />
                ) : (
                  workAndInternships.map((item) => (
                    <article
                      key={item.id}
                      className="card-hover rounded-2xl border border-ink/12 bg-surface/80 p-6 sm:p-7"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{item.kind}</span>
                          </div>
                          <h3 className="mt-1 font-display text-xl font-bold text-ink">
                            {item.roleTitle}
                          </h3>
                          <p className="text-sm text-warm">
                            {item.organization}
                            {item.location ? ` · ${item.location}` : ""}
                          </p>
                        </div>
                        <span className="rounded-md border border-ink/10 bg-canvas px-3 py-1 font-mono text-xs text-muted">
                          {formatDateRange(
                            item.startDate,
                            item.endDate,
                            item.isCurrent
                          )}
                        </span>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-muted whitespace-pre-line">
                        {item.summary}
                      </p>
                      {item.highlights.length > 0 && (
                        <ul className="mt-4 space-y-1.5 text-sm text-ink/85 list-disc pl-5">
                          {item.highlights.map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                        </ul>
                      )}
                      {item.techUsed.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {item.techUsed.map((t) => (
                            <span
                              key={t}
                              className="rounded border border-ink/10 bg-canvas px-2.5 py-0.5 font-mono text-[11px] text-muted"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}

            {activeTab === "education" && (
              <div className="space-y-4">
                {education.length === 0 ? (
                  <EmptyTabNotice label="No published education entries yet." />
                ) : (
                  education.map((edu) => (
                    <article
                      key={edu.id}
                      className="card-hover rounded-2xl border border-ink/12 bg-surface/80 p-6 sm:p-7"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                            <GraduationCap
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Education</span>
                          </div>
                          <h3 className="mt-1 font-display text-xl font-bold text-ink">
                            {edu.degree}
                            {edu.fieldOfStudy ? ` — ${edu.fieldOfStudy}` : ""}
                          </h3>
                          <p className="text-sm text-warm">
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
                        <p className="mt-4 text-sm leading-relaxed text-muted">
                          {edu.summary}
                        </p>
                      )}
                      {edu.highlights.length > 0 && (
                        <ul className="mt-4 space-y-1.5 text-sm text-ink/85 list-disc pl-5">
                          {edu.highlights.map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                        </ul>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}

            {activeTab === "certifications" && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {certifications.length === 0 ? (
                  <div className="md:col-span-2">
                    <EmptyTabNotice label="No published certifications yet." />
                  </div>
                ) : (
                  certifications.map((cert) => (
                    <article
                      key={cert.id}
                      className="card-hover rounded-2xl border border-ink/12 bg-surface/80 p-6 flex flex-col justify-between"
                    >
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-warm">
                          {cert.issuer}
                        </span>
                        <h3 className="mt-1.5 font-display text-lg font-bold text-ink">
                          {cert.title}
                        </h3>
                        {cert.credentialId && (
                          <p className="mt-1 font-mono text-xs text-subtle">
                            ID: {cert.credentialId}
                          </p>
                        )}
                        {cert.summary && (
                          <p className="mt-3 text-sm text-muted">
                            {cert.summary}
                          </p>
                        )}
                      </div>
                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
                        >
                          <span>Verify Credential</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}

            {activeTab === "achievements" && (
              <div className="space-y-4">
                {achievements.length === 0 ? (
                  <EmptyTabNotice label="No published achievements yet." />
                ) : (
                  achievements.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-ink/12 bg-surface/80 p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-warm">
                            <Award className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Achievement</span>
                          </div>
                          <h3 className="mt-1 font-display text-xl font-bold text-ink">
                            {item.roleTitle}
                          </h3>
                          <p className="text-sm text-muted">
                            {item.organization}
                          </p>
                        </div>
                        <span className="rounded-md border border-ink/10 bg-canvas px-3 py-1 font-mono text-xs text-muted">
                          {formatDateRange(item.startDate, item.endDate, false)}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-muted">{item.summary}</p>
                    </article>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function EmptyTabNotice({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-ink/12 bg-surface/40 p-8 text-center font-mono text-xs text-subtle">
      {label}
    </div>
  );
}
