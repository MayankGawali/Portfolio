'use client';

import { useState } from "react";
import { Download, Eye, EyeOff, FileText } from "lucide-react";
import Link from "next/link";
import Magnet from "@/components/react-bits/Magnet";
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

export function ResumeSection({
  resume,
  experiences,
  education,
  certifications,
  hideHeader = false,
}: {
  resume: ResumeData | null;
  experiences: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  hideHeader?: boolean;
}) {
  const [showInlinePreview, setShowInlinePreview] = useState(false);

  return (
    <section
      id="resume"
      className={hideHeader ? "py-14 sm:py-20" : "py-20 sm:py-28 hairline-t"}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {!hideHeader && (
          <SectionHeader
            index="07"
            eyebrow="CURRICULUM VITAE"
            title="Resume & Dossier"
            description="Synchronized summary of published experience, education, certifications, and the verified downloadable PDF."
          />
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Primary Resume Studio Card */}
          <div className="lg:col-span-5 rounded-2xl border border-ink/15 bg-surface p-6 sm:p-8 space-y-6">
            {resume ? (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/40 bg-accent/10 text-accent">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-bold text-ink">
                        {resume.title}
                      </h3>
                      <p className="font-mono text-xs text-subtle">
                        {resume.fileName} ·{" "}
                        {Math.max(1, Math.round(resume.fileSize / 1024))} KB
                      </p>
                    </div>
                  </div>
                  {resume.versionLabel && (
                    <span className="rounded-md border border-warm/40 bg-warm/10 px-2.5 py-1 font-mono text-[10px] text-warm uppercase">
                      {resume.versionLabel}
                    </span>
                  )}
                </div>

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
                <h3 className="font-display text-xl font-bold text-ink">
                  Resume PDF Not Yet Published
                </h3>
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

          {/* Synchronized Structured Preview / PDF Frame */}
          <div className="lg:col-span-7 space-y-6">
            {resume && showInlinePreview ? (
              <div className="overflow-hidden rounded-2xl border border-ink/15 bg-panel">
                <div className="flex items-center justify-between border-b border-ink/10 px-4 py-2.5 font-mono text-xs text-muted">
                  <span>PDF Document Preview — {resume.fileName}</span>
                  <a
                    href={resume.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline"
                  >
                    Open in tab ↗
                  </a>
                </div>
                <iframe
                  src={resume.fileUrl}
                  title={`${resume.title} PDF preview`}
                  className="h-[540px] w-full bg-canvas"
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-ink/12 bg-surface/75 p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-ink/10 pb-4">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                    Structured Resume Snapshot
                  </span>
                  <span className="font-mono text-[11px] text-subtle">
                    Derived from published DB entries
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  <div>
                    <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-warm mb-2">
                      Experience ({experiences.length})
                    </h4>
                    {experiences.length === 0 ? (
                      <p className="text-xs text-subtle">None published</p>
                    ) : (
                      <ul className="space-y-2 text-xs text-muted">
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
                    <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-warm mb-2">
                      Education ({education.length})
                    </h4>
                    {education.length === 0 ? (
                      <p className="text-xs text-subtle">None published</p>
                    ) : (
                      <ul className="space-y-2 text-xs text-muted">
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
                    <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-warm mb-2">
                      Certifications ({certifications.length})
                    </h4>
                    {certifications.length === 0 ? (
                      <p className="text-xs text-subtle">None published</p>
                    ) : (
                      <ul className="space-y-2 text-xs text-muted">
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
      </div>
    </section>
  );
}
