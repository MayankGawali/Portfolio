'use client';

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  MessageCircle,
  Send,
  Sparkles,
} from "lucide-react";
import Magnet from "@/components/react-bits/Magnet";
import { RenderIcon } from "@/components/portfolio/IconMapper";
import { SectionHeader } from "@/components/portfolio/SectionHeader";
import type { HeroSocialLink } from "@/components/portfolio/HeroSection";

export function ContactSection({
  contactEmail,
  whatsappUrl,
  socialLinks,
  hideHeader = false,
}: {
  contactEmail: string | null;
  whatsappUrl: string | null;
  socialLinks: HeroSocialLink[];
  hideHeader?: boolean;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<
    "Engineering Role" | "Freelance / Consulting" | "Collaboration" | "General"
  >("General");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [roughNotes, setRoughNotes] = useState("");
  const [assisting, setAssisting] = useState(false);
  const [assistHints, setAssistHints] = useState<{
    missingDetails: string[];
    relevantProjects: Array<{ slug: string; title: string }>;
    mode: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "partial" | "error";
    text: string;
  } | null>(null);

  async function handleAiStructure() {
    if (roughNotes.trim().length < 6 || assisting) return;
    setAssisting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/ai/contact-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roughIdea: roughNotes,
          senderName: name || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: {
          category:
            | "Engineering Role"
            | "Freelance / Consulting"
            | "Collaboration"
            | "General";
          suggestedSubject: string;
          structuredMessage: string;
          missingDetails: string[];
          relevantProjects: Array<{ slug: string; title: string }>;
          mode: string;
        };
      };
      if (!res.ok || !json.ok || !json.data) {
        setFeedback({
          type: "error",
          text: json.error || "Could not structure inquiry right now.",
        });
        return;
      }
      setCategory(json.data.category);
      if (!subject.trim()) setSubject(json.data.suggestedSubject);
      setMessage(json.data.structuredMessage);
      setAssistHints({
        missingDetails: json.data.missingDetails,
        relevantProjects: json.data.relevantProjects,
        mode: json.data.mode,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error reaching AI contact composer.",
      });
    } finally {
      setAssisting(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (name.trim().length < 2) {
      setFeedback({ type: "error", text: "Please enter your full name." });
      return;
    }
    if (!email.includes("@")) {
      setFeedback({ type: "error", text: "Please provide a valid email." });
      return;
    }
    if (subject.trim().length < 3) {
      setFeedback({ type: "error", text: "Please enter a brief subject." });
      return;
    }
    if (message.trim().length < 12) {
      setFeedback({
        type: "error",
        text: "Please write at least 12 characters in your message.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, category, message, website }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: {
          emailDelivered: boolean;
          deliveryNote: string;
        };
        error?: string;
      };

      if (!res.ok || !json.ok || !json.data) {
        setFeedback({
          type: "error",
          text: json.error || "Unable to send your message right now.",
        });
        return;
      }

      setFeedback({
        type: json.data.emailDelivered ? "success" : "partial",
        text: json.data.deliveryNote,
      });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setFeedback({
        type: "error",
        text: "Network error occurred while submitting your inquiry.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className={hideHeader ? "py-14 sm:py-20" : "py-20 sm:py-28 hairline-t"}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {!hideHeader && (
          <SectionHeader
            index="08"
            eyebrow="DIRECT DISPATCH"
            title="Get In Touch"
            description="Have a product engineering challenge, role, or technical collaboration in mind? Send an inquiry directly to the backend inbox."
          />
        )}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Channels Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-ink/12 bg-surface p-6 sm:p-7 space-y-5">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                Direct Channels
              </h3>

              {contactEmail ? (
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-center gap-3 rounded-xl border border-ink/10 bg-canvas/75 p-4 transition-colors hover:border-accent/45"
                >
                  <Mail className="h-5 w-5 text-accent" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase text-subtle">
                      Email
                    </span>
                    <span className="block truncate text-sm font-medium text-ink">
                      {contactEmail}
                    </span>
                  </div>
                </a>
              ) : (
                <div className="rounded-xl border border-dashed border-ink/12 bg-canvas/50 p-4 font-mono text-xs text-subtle">
                  Direct email address configurable in Admin Studio → Website
                  Settings.
                </div>
              )}

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-ink/10 bg-canvas/75 p-4 transition-colors hover:border-accent/45"
                >
                  <MessageCircle
                    className="h-5 w-5 text-accent"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block font-mono text-[10px] uppercase text-subtle">
                      WhatsApp Direct
                    </span>
                    <span className="block text-sm font-medium text-ink">
                      Open click-to-chat conversation ↗
                    </span>
                  </div>
                </a>
              )}

              {socialLinks.length > 0 && (
                <div className="pt-2">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-subtle mb-3">
                    Verified Profiles
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {socialLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-ink/12 bg-canvas px-3.5 py-2 font-mono text-xs text-muted hover:border-accent/45 hover:text-ink"
                      >
                        <RenderIcon iconKey={link.iconKey} className="h-4 w-4" />
                        <span>{link.platform}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Real Validated Contact Form */}
          <div className="lg:col-span-7 space-y-5">
            {/* AI Inquiry Structuring Companion */}
            <div className="rounded-2xl border border-accent/25 bg-surface/85 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  AI Inquiry Structuring Assistant
                </span>
                <span className="font-mono text-[10px] text-subtle">
                  Drafts stay editable — nothing submits without you
                </span>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={roughNotes}
                  onChange={(e) => setRoughNotes(e.target.value)}
                  placeholder="Jot rough notes (e.g. hiring full-stack engineer for Q1 fintech build)..."
                  aria-label="Rough notes for AI inquiry structuring"
                  className="flex-1 rounded-xl border border-ink/15 bg-canvas px-3.5 py-2.5 text-xs text-ink placeholder:text-subtle focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  disabled={assisting || roughNotes.trim().length < 6}
                  onClick={() => void handleAiStructure()}
                  className="rounded-xl border border-accent/45 bg-accent/12 px-4 py-2 font-mono text-[11px] font-semibold text-accent hover:bg-accent/20 disabled:opacity-40"
                >
                  {assisting ? "Structuring..." : "Draft Structured Inquiry"}
                </button>
              </div>
              {assistHints && (
                <div className="rounded-xl border border-ink/10 bg-canvas/80 p-3 text-xs space-y-1.5">
                  <p className="font-mono text-[10px] text-warm uppercase">
                    Suggested Category: {category}
                  </p>
                  {assistHints.missingDetails.length > 0 && (
                    <p className="text-muted">
                      Optional details to clarify:{" "}
                      {assistHints.missingDetails.join(" · ")}
                    </p>
                  )}
                  {assistHints.relevantProjects.length > 0 && (
                    <p className="text-muted">
                      Related published work:{" "}
                      {assistHints.relevantProjects.map((p) => p.title).join(", ")}
                    </p>
                  )}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-ink/15 bg-surface p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-xs uppercase tracking-[0.14em] text-muted mb-2"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ada Lovelace"
                    className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-xs uppercase tracking-[0.14em] text-muted mb-2"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ada@example.com"
                    className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block font-mono text-xs uppercase tracking-[0.14em] text-muted mb-2"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Full-Stack Architecture / Engineering Role"
                    className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-category"
                    className="block font-mono text-xs uppercase tracking-[0.14em] text-muted mb-2"
                  >
                    Enquiry Type
                  </label>
                  <select
                    id="contact-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(
                        e.target.value as
                          | "Engineering Role"
                          | "Freelance / Consulting"
                          | "Collaboration"
                          | "General"
                      )
                    }
                    className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="General">General</option>
                    <option value="Engineering Role">Engineering Role</option>
                    <option value="Freelance / Consulting">
                      Freelance / Consulting
                    </option>
                    <option value="Collaboration">Collaboration</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-xs uppercase tracking-[0.14em] text-muted mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share context, timeline, or technical goals..."
                  className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-3 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none resize-y"
                />
              </div>

              {/* Honeypot anti-spam field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {feedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`flex items-start gap-2.5 rounded-xl border p-4 text-sm ${
                    feedback.type === "success"
                      ? "border-success/40 bg-success/10 text-success"
                      : feedback.type === "partial"
                      ? "border-warm/40 bg-warm/10 text-warm"
                      : "border-danger/40 bg-danger/10 text-danger"
                  }`}
                >
                  {feedback.type === "error" ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 pt-1">
                <span className="font-mono text-[11px] text-subtle">
                  Server-validated · Stored securely
                </span>
                <Magnet padding={25} magnetStrength={0.25} maxOffset={8}>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-canvas transition-opacity hover:brightness-110 disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{submitting ? "Dispatching..." : "Send Message"}</span>
                  </button>
                </Magnet>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
