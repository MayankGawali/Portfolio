'use client';

import { useState } from "react";
import {
  Award,
  Briefcase,
  Code2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Film,
  GraduationCap,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import Magnet from "@/components/react-bits/Magnet";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { SectionHeader } from "@/components/portfolio/SectionHeader";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
} from "@/components/portfolio/ExperienceSection";

export type ResumeData = {
  id: string;
  title: string;
  summary: string | null;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  versionLabel: string | null;
  skillsSummary: string[];
};

export type ResumeSkillGroup = {
  id: string;
  name: string;
  skills: string[];
};

export type ResumeProjectSummary = {
  id: string;
  slug: string;
  title: string;
  category: string;
  techStack: string[];
  description: string;
};

function formatDateRange(
  startIso: string,
  endIso: string | null,
  isCurrent: boolean
) {
  const start = new Date(startIso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  if (isCurrent) return `${start} — Present`;
  if (!endIso) return start;
  const end = new Date(endIso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  return `${start} — ${end}`;
}

export function ResumeSection({
  resume,
  experiences,
  education,
  certifications,
  skillGroups = [],
  projects = [],
  developerName,
  developerRole,
  contactEmail,
  githubUsername,
  aboutHeadline,
  hideHeader = false,
}: {
  resume: ResumeData | null;
  experiences: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  skillGroups?: ResumeSkillGroup[];
  projects?: ResumeProjectSummary[];
  developerName?: string;
  developerRole?: string;
  contactEmail?: string | null;
  githubUsername?: string | null;
  aboutHeadline?: string;
  hideHeader?: boolean;
}) {
  const [showInlinePreview, setShowInlinePreview] = useState(false);

  return (
    <section
      id="resume"
      className={hideHeader ? "py-14 sm:py-20" : "py-20 sm:py-28 hairline-t"}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        {!hideHeader && (
          <SectionHeader
            index="07"
            eyebrow="CURRICULUM VITAE"
            title="Resume & Dossier"
            description="Synchronized summary of published experience, education, certifications, and the verified downloadable PDF."
          />
        )}

        {/* Top Row: Primary PDF Card + Inline Preview / Quick Snapshot */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-ink/15 bg-surface p-6 sm:p-8 space-y-6">
            {resume ? (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/40 bg-accent/10 text-accent">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-bold text-ink">
                        {resume.title}
                      </h2>
                      <p className="font-mono text-xs text-subtle">
                        {resume.fileName} ·{" "}
                        {Math.max(1, Math.round(resume.fileSize / 1024))} KB
                      </p>
                    </div>
                  </div>
                  {resume.versionLabel && (
                    <span className="shrink-0 rounded-md border border-warm/40 bg-warm/10 px-2.5 py-1 font-mono text-[10px] text-warm uppercase">
                      {resume.versionLabel}
                    </span>
                  )}
                </div>

                {(developerName || contactEmail || githubUsername) && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 border-y border-ink/10 py-3 font-mono text-[11px] text-muted">
                    {developerName && (
                      <span className="text-ink font-medium">{developerName}</span>
                    )}
                    {developerRole && <span>{developerRole}</span>}
                    {contactEmail && <span>{contactEmail}</span>}
                    {githubUsername && (
                      <a
                        href={`https://github.com/${githubUsername}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent hover:underline"
                      >
                        github.com/{githubUsername}
                      </a>
                    )}
                  </div>
                )}

                {resume.summary && (
                  <p className="text-sm leading-relaxed text-muted whitespace-pre-line">
                    {resume.summary}
                  </p>
                )}

                {resume.skillsSummary.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {resume.skillsSummary.map((skill) => (
                      <span
                        key={skill}
                        className="rounded border border-ink/10 bg-canvas px-2.5 py-1 font-mono text-[11px] text-ink/85"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Magnet padding={30} magnetStrength={0.25} maxOffset={10}>
                    <a
                      href="/api/resume/download"
                      onClick={() => {
                        void fetch("/api/events", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            eventType: "resume_download",
                            path: "/resume",
                            target: resume.fileName,
                          }),
                        }).catch(() => {});
                      }}
                      className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 font-mono text-xs font-semibold text-canvas uppercase hover:brightness-110"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download PDF</span>
                    </a>
                  </Magnet>

                  <button
                    type="button"
                    onClick={() => setShowInlinePreview((prev) => !prev)}
                    className="inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-panel px-4 py-3 font-mono text-xs text-ink hover:border-accent/50"
                  >
                    {showInlinePreview ? (
                      <>
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                        <span>Hide Preview</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        <span>Preview PDF</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-ink/15 bg-panel text-subtle">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="font-display text-xl font-bold text-ink">
                  Resume PDF Not Yet Published
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  A downloadable PDF resume has not been published yet. Upload a
                  PDF in Admin Studio → Resume Management to enable live preview
                  and download, or request a copy directly via the contact form.
                </p>
                <Link
                  href="/contact"
                  className="inline-flex items-center rounded-lg border border-accent/40 bg-accent/10 px-4 py-2.5 font-mono text-xs text-accent hover:bg-accent/20"
                >
                  Request Resume via Contact →
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-6">
            {resume && showInlinePreview ? (
              <div className="overflow-hidden rounded-2xl border border-ink/15 bg-panel">
                <div className="flex items-center justify-between border-b border-ink/10 px-4 py-2.5 font-mono text-xs text-muted">
                  <span>PDF Document Preview — {resume.fileName}</span>
                  <a
                    href={resume.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-accent hover:underline"
                  >
                    <span>Open in tab</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
                <iframe
                  src={`${resume.fileUrl}#toolbar=0&navpanes=0&view=FitH`}
                  title={`${resume.title} PDF preview`}
                  className="h-[580px] sm:h-[780px] w-full border-0 bg-white"
                />
              </div>
            ) : (
              <div className="card-hover rounded-2xl border border-ink/12 bg-surface/75 p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-4">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                    Structured Resume Snapshot
                  </span>
                  <span className="font-mono text-[11px] text-subtle">
                    Synchronized from published portfolio records
                  </span>
                </div>

                {aboutHeadline && (
                  <p className="text-sm leading-relaxed text-ink/90">
                    {aboutHeadline}
                  </p>
                )}

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  <div>
                    <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-warm mb-2.5">
                      Achievements &amp; Exp ({experiences.length})
                    </h3>
                    {experiences.length === 0 ? (
                      <p className="text-xs text-subtle">None published</p>
                    ) : (
                      <ul className="space-y-2.5 text-xs text-muted">
                        {experiences.slice(0, 4).map((e) => (
                          <li key={e.id}>
                            <span className="block font-medium text-ink">
                              {e.roleTitle}
                            </span>
                            <span className="text-subtle">{e.organization}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-warm mb-2.5">
                      Education ({education.length})
                    </h3>
                    {education.length === 0 ? (
                      <p className="text-xs text-subtle">None published</p>
                    ) : (
                      <ul className="space-y-2.5 text-xs text-muted">
                        {education.slice(0, 4).map((ed) => (
                          <li key={ed.id}>
                            <span className="block font-medium text-ink">
                              {ed.degree}
                            </span>
                            <span className="text-subtle">{ed.institution}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-warm mb-2.5">
                      Certificates ({certifications.length})
                    </h3>
                    {certifications.length === 0 ? (
                      <p className="text-xs text-subtle">None published</p>
                    ) : (
                      <ul className="space-y-2.5 text-xs text-muted">
                        {certifications.slice(0, 4).map((c) => (
                          <li key={c.id}>
                            <span className="block font-medium text-ink">
                              {c.title}
                            </span>
                            <span className="text-subtle">{c.issuer}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full Editorial Dossier Sections */}
        <div className="space-y-12 pt-8 hairline-t">
          {/* 01 // Technical Skills Matrix */}
          {skillGroups.length > 0 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  <span>01 // Technical Stack</span>
                </div>
                <Link
                  href="/skills"
                  className="font-mono text-xs text-muted hover:text-accent"
                >
                  Interactive Skill Sandbox →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {skillGroups.map((group) => (
                  <div
                    key={group.id}
                    className="card-hover rounded-2xl border border-ink/12 bg-surface/80 p-5 space-y-3"
                  >
                    <h3 className="font-display text-sm font-bold text-ink">
                      {group.name}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {group.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded border border-ink/10 bg-canvas px-2 py-0.5 font-mono text-[11px] text-muted"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 02 // Certifications, Hackathons & Simulations */}
          {certifications.length > 0 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-warm">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  <span>02 // Certifications, Hackathons &amp; Programs</span>
                </div>
                <Link
                  href="/education"
                  className="font-mono text-xs text-muted hover:text-accent"
                >
                  Credentials Archive →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {certifications.map((cert) => (
                  <SpotlightCard
                    key={cert.id}
                    spotlightColor="rgba(56, 232, 198, 0.14)"
                    className="rounded-2xl border border-ink/12 bg-surface/85 p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-warm">
                          {cert.issuer}
                        </span>
                        {cert.issuedAt && (
                          <span className="shrink-0 font-mono text-[11px] text-subtle">
                            {new Date(cert.issuedAt).toLocaleDateString(
                              "en-US",
                              { month: "short", year: "numeric" }
                            )}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-bold text-ink">
                        {cert.title}
                      </h3>
                      {cert.summary && (
                        <p className="text-sm leading-relaxed text-muted">
                          {cert.summary}
                        </p>
                      )}
                    </div>
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
                      >
                        <span>Inspect Repository / Credential</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </SpotlightCard>
                ))}
              </div>
            </div>
          )}

          {/* 03 // Education */}
          {education.length > 0 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                <span>03 // Academic Background</span>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {education.map((edu) => (
                  <article
                    key={edu.id}
                    className="card-hover rounded-2xl border border-ink/12 bg-surface/80 p-6 space-y-2.5"
                  >
                    <p className="font-mono text-[11px] text-warm">
                      {formatDateRange(edu.startDate, edu.endDate, edu.isCurrent)}
                    </p>
                    <h3 className="font-display text-lg font-bold text-ink">
                      {edu.degree}
                      {edu.fieldOfStudy ? ` — ${edu.fieldOfStudy}` : ""}
                    </h3>
                    <p className="font-mono text-xs text-accent">
                      {edu.institution}
                    </p>
                    {edu.summary && (
                      <p className="text-xs leading-relaxed text-muted pt-1">
                        {edu.summary}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* 04 // Competitive Sports & Achievements */}
          {experiences.length > 0 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                  <span>04 // Sports, Leadership &amp; Experience</span>
                </div>
                <Link
                  href="/experience"
                  className="font-mono text-xs text-muted hover:text-accent"
                >
                  Full Experience Timeline →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {experiences.map((item) => (
                  <article
                    key={item.id}
                    className="card-hover rounded-2xl border border-ink/12 bg-surface/80 p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] text-accent uppercase">
                        <Briefcase className="h-3 w-3" aria-hidden="true" />
                        {item.kind}
                      </span>
                      <span className="font-mono text-[11px] text-subtle">
                        {formatDateRange(
                          item.startDate,
                          item.endDate,
                          item.isCurrent
                        )}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-ink">
                      {item.roleTitle}
                    </h3>
                    <p className="font-mono text-xs text-warm">
                      {item.organization}
                    </p>
                    <p className="text-sm leading-relaxed text-muted">
                      {item.summary}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* 05 // Creative Capabilities & Upbringing Values */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="card-hover rounded-2xl border border-ink/12 bg-surface/80 p-6 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-accent">
                <Film className="h-4 w-4" aria-hidden="true" />
                <span>Creative Capabilities &amp; Video Editing</span>
              </div>
              <p className="text-sm leading-relaxed text-muted">
                Experienced video editor and digital visual storyteller skilled
                in pacing, visual hierarchy, frame composition, and post-production
                workflows — directly strengthening frontend motion timing and
                UI/UX product communication.
              </p>
            </div>
            <div className="card-hover rounded-2xl border border-ink/12 bg-surface/80 p-6 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-warm">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Core Values &amp; Engineering Discipline</span>
              </div>
              <p className="text-sm leading-relaxed text-muted">
                Shaped by an Indian Army family upbringing and schooling across
                Army Public Schools (Bengaluru &amp; Kota) — bringing punctuality,
                accountability, honest communication, coachability, and composure
                under tight engineering deadlines.
              </p>
            </div>
          </div>

          {/* 06 // Published Projects Strip (when present) */}
          {projects.length > 0 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                  06 // Featured Published Projects
                </span>
                <Link
                  href="/projects"
                  className="font-mono text-xs text-muted hover:text-accent"
                >
                  Explore All Projects →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {projects.slice(0, 4).map((proj) => (
                  <Link
                    key={proj.id}
                    href={`/projects/${proj.slug}`}
                    className="card-hover rounded-2xl border border-ink/12 bg-surface/80 p-5 space-y-2"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-warm">
                      {proj.category}
                    </span>
                    <h3 className="font-display text-base font-bold text-ink">
                      {proj.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted line-clamp-2">
                      {proj.description}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
