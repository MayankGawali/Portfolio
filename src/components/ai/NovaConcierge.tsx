'use client';

import {
  ArrowRight,
  Bot,
  Compass,
  FolderGit2,
  MousePointer2,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PRIMARY_NAV_ITEMS } from "@/components/portfolio/Navbar";
import {
  usePortfolioExperience,
  type VisitorRoleLens,
} from "@/lib/experience-context";
import { cn } from "@/lib/utils";

type Citation = {
  id: string;
  kind: string;
  title: string;
  route: string;
  snippet: string;
};

type NavAction = {
  label: string;
  href?: string;
  action?: "recruiter" | "settings";
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: string;
  provider?: string | null;
  model?: string | null;
  citations?: Citation[];
  navActions?: NavAction[];
};

function detectConversationalActions(query: string): NavAction[] {
  const q = query.toLowerCase();
  const actions: NavAction[] = [];
  if (/(project|build|backend|frontend|ai|architecture|repo)/.test(q)) {
    actions.push({ label: "Explore Projects", href: "/projects" });
  }
  if (/(github|code|repository)/.test(q)) {
    actions.push({ label: "View Skills & GitHub", href: "/skills" });
  }
  if (/(resume|cv|pdf|education|certif|hackathon|deloitte|internship)/.test(q)) {
    actions.push({ label: "Open Resume Dossier", href: "/resume" });
  }
  if (/(contact|email|hire|reach|whatsapp|linkedin)/.test(q)) {
    actions.push({ label: "Open Contact Console", href: "/contact" });
  }
  if (/(recruiter|summary|hiring|job)/.test(q)) {
    actions.push({ label: "Switch to Recruiter Mode", action: "recruiter" });
  }
  if (/(cursor|theme|light|dark|setting|sound|3d)/.test(q)) {
    actions.push({ label: "Open Experience Studio", action: "settings" });
  }
  return actions.slice(0, 3);
}

const STARTER_PROMPTS = [
  "What technologies does this developer specialize in?",
  "Summarize the backend architecture & security practices.",
  "Which GitHub repositories demonstrate full-stack depth?",
  "How can I reach out about an engineering role?",
];

const LENS_OPTIONS: Array<{ id: VisitorRoleLens; label: string }> = [
  { id: "all", label: "All Views" },
  { id: "leader", label: "Eng Leader" },
  { id: "recruiter", label: "Recruiter" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "creative", label: "Creative Dev" },
];

export function NovaConcierge({
  developerName,
  aiEnabled = true,
}: {
  developerName: string;
  aiEnabled?: boolean;
}) {
  const router = useRouter();
  const {
    novaOpen,
    setNovaOpen,
    novaSeedPrompt,
    novaProjectSlug,
    clearNovaSeed,
    roleLens,
    setRoleLens,
    cursorEnabled,
    toggleCursor,
    commandOpen,
    setCommandOpen,
    setSettingsOpen,
  } = usePortfolioExperience();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [commandQuery, setCommandQuery] = useState("");

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (!novaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNovaOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [novaOpen, setNovaOpen]);

  useEffect(() => {
    if (!commandOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCommandOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [commandOpen, setCommandOpen]);

  async function askNova(questionText: string, explicitProjectSlug?: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg].slice(-8);
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      void fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType: "nova_query",
          path: window.location.pathname,
          target: trimmed.slice(0, 80),
        }),
      }).catch(() => {});

      const res = await fetch("/api/ai/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          projectSlug: explicitProjectSlug ?? novaProjectSlug ?? undefined,
          roleLens,
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: {
          answer: string;
          mode: string;
          provider: string | null;
          model: string | null;
          citations: Citation[];
        };
      };

      if (!res.ok || !json.ok || !json.data) {
        setErrorMsg(json.error || "NOVA could not answer right now.");
        return;
      }

      const navActions = detectConversationalActions(trimmed);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: json.data!.answer,
          mode: json.data!.mode,
          provider: json.data!.provider,
          model: json.data!.model,
          citations: json.data!.citations,
          navActions,
        },
      ]);
    } catch {
      setErrorMsg("Network error connecting to NOVA backend.");
    } finally {
      setLoading(false);
    }
  }

  const askNovaRef = useRef(askNova);
  useEffect(() => {
    askNovaRef.current = askNova;
  });

  // Execute external pre-seeded query (from Architecture Explorer or Role Lens)
  useEffect(() => {
    if (!novaOpen || !novaSeedPrompt) return;
    const q = novaSeedPrompt;
    const slug = novaProjectSlug ?? undefined;
    const timer = window.setTimeout(() => {
      clearNovaSeed();
      void askNovaRef.current(q, slug);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [novaOpen, novaSeedPrompt, novaProjectSlug, clearNovaSeed]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void askNova(input);
  }

  const filteredRoutes = PRIMARY_NAV_ITEMS.filter(
    (item) =>
      !commandQuery.trim() ||
      item.label.toLowerCase().includes(commandQuery.toLowerCase()) ||
      item.href.toLowerCase().includes(commandQuery.toLowerCase())
  );

  if (!aiEnabled) return null;

  return (
    <>
      {/* Floating NOVA Trigger Pill */}
      {!novaOpen && (
        <button
          type="button"
          onClick={() => {
            setNovaOpen(true);
            setTimeout(() => inputRef.current?.focus(), 60);
          }}
          data-cursor="button"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-accent/45 bg-surface/95 px-4 py-2.5 font-mono text-xs font-semibold text-ink shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all hover:border-accent hover:bg-panel"
          aria-label="Open NOVA Engineering Intelligence assistant"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
          </span>
          <span>NOVA AI</span>
        </button>
      )}

      {/* NOVA Engineering Intelligence Drawer */}
      {novaOpen && (
        <aside
          role="dialog"
          aria-label="NOVA — Engineering Intelligence"
          className="fixed bottom-4 right-4 z-50 flex h-[min(640px,84vh)] w-[min(440px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-ink/15 bg-surface/96 shadow-2xl backdrop-blur-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-ink/10 bg-canvas/85 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/40 bg-accent/12 text-accent">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-ink leading-none">
                  NOVA
                </p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-accent uppercase">
                  Engineering Intelligence
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  title="Reset conversation"
                  aria-label="Reset conversation"
                  className="rounded-md p-1.5 text-muted hover:bg-panel hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setNovaOpen(false)}
                aria-label="Close NOVA assistant"
                className="rounded-md p-1.5 text-muted hover:bg-panel hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Grounding Strip */}
          <div className="flex items-center justify-between border-b border-ink/8 bg-panel/60 px-4 py-1.5 font-mono text-[10px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3 w-3 text-accent" aria-hidden="true" />
              Grounded strictly in {developerName}&apos;s published records
            </span>
            <span className="uppercase text-accent">{roleLens}</span>
          </div>

          {/* Transcript */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-ink/10 bg-panel/70 p-3.5 text-xs leading-relaxed text-muted">
                  Ask me about documented technologies, project architecture,
                  engineering trade-offs, synced GitHub work, or how to reach out.
                  If something isn&apos;t published in the portfolio database,
                  I&apos;ll tell you openly rather than guessing.
                </div>
                <div className="space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
                    Suggested Questions
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {STARTER_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void askNova(q)}
                        className="flex items-center justify-between rounded-lg border border-ink/10 bg-canvas/60 px-3 py-2 text-left text-xs text-ink/90 transition-colors hover:border-accent/40 hover:text-accent"
                      >
                        <span>{q}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "space-y-2",
                    m.role === "user" ? "pl-8" : "pr-3"
                  )}
                >
                  <div
                    className={cn(
                      "rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line",
                      m.role === "user"
                        ? "ml-auto bg-accent/15 border border-accent/35 text-ink"
                        : "bg-panel/90 border border-ink/10 text-ink/90"
                    )}
                  >
                    {m.content}
                  </div>

                  {m.role === "assistant" && (
                    <div className="space-y-1.5 px-1">
                      {m.mode && (
                        <div className="flex items-center gap-2 font-mono text-[10px] text-subtle">
                          <span>
                            {m.mode === "llm"
                              ? `Model: ${m.provider}/${m.model}`
                              : m.mode === "guardrail"
                                ? "Security Guardrail"
                                : "Mode: Grounded Retrieval (set OPENAI/GEMINI/ANTHROPIC key for LLM synthesis)"}
                          </span>
                        </div>
                      )}
                      {((m.citations && m.citations.length > 0) ||
                        (m.navActions && m.navActions.length > 0)) && (
                        <div className="flex flex-wrap gap-1.5">
                          {m.navActions?.map((act) =>
                            act.href ? (
                              <button
                                key={act.label}
                                type="button"
                                onClick={() => {
                                  setNovaOpen(false);
                                  router.push(act.href!);
                                }}
                                className="inline-flex items-center gap-1 rounded-md border border-accent/45 bg-accent/12 px-2 py-0.5 font-mono text-[10px] font-medium text-accent hover:bg-accent/20"
                              >
                                <Compass className="h-2.5 w-2.5" aria-hidden="true" />
                                <span>{act.label}</span>
                              </button>
                            ) : (
                              <button
                                key={act.label}
                                type="button"
                                onClick={() => {
                                  if (act.action === "recruiter") {
                                    setRoleLens("recruiter");
                                  } else if (act.action === "settings") {
                                    setNovaOpen(false);
                                    setSettingsOpen(true);
                                  }
                                }}
                                className="inline-flex items-center gap-1 rounded-md border border-warm/45 bg-warm/12 px-2 py-0.5 font-mono text-[10px] font-medium text-warm hover:bg-warm/20"
                              >
                                <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                                <span>{act.label}</span>
                              </button>
                            )
                          )}
                          {m.citations?.map((c) => (
                            <Link
                              key={c.id}
                              href={c.route}
                              onClick={() => setNovaOpen(false)}
                              className="inline-flex items-center gap-1 rounded-md border border-ink/12 bg-canvas/80 px-2 py-0.5 font-mono text-[10px] text-accent hover:border-accent/50"
                            >
                              <FolderGit2 className="h-2.5 w-2.5" aria-hidden="true" />
                              <span>{c.title}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="rounded-xl border border-ink/10 bg-panel/60 px-3.5 py-2.5 font-mono text-xs text-accent animate-pulse">
                Retrieving grounded context...
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">
                {errorMsg}
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-ink/10 bg-canvas/85 p-3 flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about stack, architecture, or repos..."
              aria-label="Ask NOVA Engineering Intelligence"
              maxLength={1200}
              className="flex-1 rounded-lg border border-ink/15 bg-panel px-3 py-2 text-xs text-ink placeholder:text-subtle focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || input.trim().length < 2}
              aria-label="Send message to NOVA"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-canvas disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        </aside>
      )}

      {/* Global Public Command & Smart Discovery Palette (Ctrl/Cmd + K) */}
      {commandOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global Portfolio Navigation & AI Search"
          className="fixed inset-0 z-[70] flex items-start justify-center bg-canvas/75 backdrop-blur-sm p-4 pt-20"
          onClick={() => setCommandOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-ink/15 bg-surface shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-ink/10 px-4 py-3">
              <Search className="h-4 w-4 text-accent" aria-hidden="true" />
              <input
                autoFocus
                type="text"
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Jump to page or ask NOVA / Project Explorer..."
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-subtle focus:outline-none"
              />
              <kbd className="rounded border border-ink/15 px-1.5 py-0.5 font-mono text-[10px] text-subtle">
                ESC
              </kbd>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
              {commandQuery.trim().length >= 2 && (
                <div className="space-y-1.5">
                  <p className="px-2 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                    Intelligent Actions
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const q = commandQuery.trim();
                      setCommandOpen(false);
                      setCommandQuery("");
                      setNovaOpen(true);
                      void askNova(q);
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-left text-xs text-accent hover:bg-accent/15"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Ask NOVA: &ldquo;{commandQuery.trim()}&rdquo;
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const q = commandQuery.trim();
                      setCommandOpen(false);
                      setCommandQuery("");
                      router.push(`/projects?explore=${encodeURIComponent(q)}`);
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-ink/12 bg-panel px-3 py-2 text-left text-xs text-ink hover:border-accent/40"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Compass className="h-3.5 w-3.5 text-warm" aria-hidden="true" />
                      Explore Projects matching &ldquo;{commandQuery.trim()}&rdquo;
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="space-y-1">
                <p className="px-2 font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
                  Routes
                </p>
                {filteredRoutes.map((route) => (
                  <button
                    key={route.href}
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      setCommandQuery("");
                      router.push(route.href);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs text-ink hover:bg-panel"
                  >
                    <span>{route.label}</span>
                    <span className="font-mono text-[11px] text-subtle">
                      {route.href}
                    </span>
                  </button>
                ))}
              </div>

              <div className="space-y-2 border-t border-ink/10 pt-3">
                <div className="flex items-center justify-between px-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
                    Visitor Perspective Lens
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCommandOpen(false);
                        setSettingsOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-accent/40 bg-accent/10 px-2 py-1 font-mono text-[10px] text-accent hover:bg-accent/15"
                    >
                      <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                      Cursor &amp; UX Studio
                    </button>
                    <button
                      type="button"
                      onClick={toggleCursor}
                      className="inline-flex items-center gap-1.5 rounded-md border border-ink/12 px-2 py-1 font-mono text-[10px] text-muted hover:text-ink"
                    >
                      <MousePointer2 className="h-3 w-3 text-accent" aria-hidden="true" />
                      Cursor FX: {cursorEnabled ? "On" : "Off"}
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 px-2">
                  {LENS_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRoleLens(opt.id)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors",
                        roleLens === opt.id
                          ? "border-accent bg-accent/15 text-accent"
                          : "border-ink/12 bg-panel text-muted hover:text-ink"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
