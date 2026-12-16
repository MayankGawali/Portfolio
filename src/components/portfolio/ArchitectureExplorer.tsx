'use client';

import { Cpu, Database, Globe, Layers, Server, Sparkles } from "lucide-react";
import { useState } from "react";
import { usePortfolioExperience } from "@/lib/experience-context";
import { cn } from "@/lib/utils";

export type ArchitectureNode = {
  id: string;
  label: string;
  layer: string;
  role: string;
  stack?: string[];
};

function parseStructuredNodes(
  rawJson: unknown,
  title: string,
  technicalArchitecture: string | null,
  techStack: string[]
): { nodes: ArchitectureNode[]; sourceMode: "configured" | "derived" } {
  if (
    rawJson &&
    typeof rawJson === "object" &&
    Array.isArray((rawJson as { nodes?: unknown[] }).nodes)
  ) {
    const validNodes = (rawJson as { nodes: unknown[] }).nodes.filter(
      (n): n is ArchitectureNode =>
        Boolean(n) &&
        typeof n === "object" &&
        typeof (n as ArchitectureNode).id === "string" &&
        typeof (n as ArchitectureNode).label === "string"
    );
    if (validNodes.length > 0) {
      return { nodes: validNodes, sourceMode: "configured" };
    }
  }

  // Derive strictly from documented techStack + technicalArchitecture without inventing components
  const derived: ArchitectureNode[] = [];
  if (techStack.length > 0) {
    derived.push({
      id: "stack-surface",
      label: `${title} Interface & Runtime`,
      layer: "Documented Stack",
      role:
        technicalArchitecture ||
        "Implemented using the verified project technologies listed below.",
      stack: techStack,
    });
  }
  if (technicalArchitecture) {
    const clauses = technicalArchitecture
      .split(/\.(?:\s+|$)/)
      .map((s) => s.trim())
      .filter((s) => s.length > 15)
      .slice(0, 4);

    clauses.forEach((clause, idx) => {
      derived.push({
        id: `doc-node-${idx + 1}`,
        label: `Architecture Layer 0${idx + 1}`,
        layer: "Documented Architecture",
        role: `${clause}.`,
      });
    });
  }

  return { nodes: derived, sourceMode: "derived" };
}

function layerIcon(layer: string) {
  const lower = layer.toLowerCase();
  if (lower.includes("data") || lower.includes("db")) return Database;
  if (lower.includes("api") || lower.includes("backend") || lower.includes("server"))
    return Server;
  if (lower.includes("ui") || lower.includes("front") || lower.includes("web"))
    return Globe;
  if (lower.includes("ai") || lower.includes("model")) return Cpu;
  return Layers;
}

export function ArchitectureExplorer({
  projectSlug,
  projectTitle,
  technicalArchitecture,
  techStack,
  architectureNodes,
}: {
  projectSlug: string;
  projectTitle: string;
  technicalArchitecture: string | null;
  techStack: string[];
  architectureNodes: unknown;
}) {
  const { openNovaWithQuery } = usePortfolioExperience();
  const { nodes, sourceMode } = parseStructuredNodes(
    architectureNodes,
    projectTitle,
    technicalArchitecture,
    techStack
  );
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id ?? "");

  if (nodes.length === 0) return null;

  const activeNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];

  return (
    <section className="rounded-2xl border border-ink/12 bg-surface/85 p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
            Interactive Architecture Explorer
          </span>
          <h2 className="mt-1 font-display text-xl font-bold text-ink">
            System Components &amp; Boundaries
          </h2>
        </div>
        <span className="rounded-full border border-ink/12 bg-panel px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-muted">
          {sourceMode === "configured"
            ? "Configured System Graph"
            : "Derived from Documented Architecture"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {nodes.map((node, idx) => {
          const Icon = layerIcon(node.layer);
          const selected = node.id === activeNode.id;
          return (
            <button
              key={node.id}
              type="button"
              data-cursor="architecture"
              onClick={() => setSelectedId(node.id)}
              aria-pressed={selected}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-4 text-left transition-all",
                selected
                  ? "border-accent/60 bg-accent/10 shadow-[0_0_24px_rgba(56,232,198,0.1)]"
                  : "border-ink/12 bg-panel/60 hover:border-ink/25"
              )}
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-ink/15 bg-canvas font-mono text-xs text-accent">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
                  0{idx + 1} · {node.layer}
                </p>
                <p className="font-display text-sm font-bold text-ink">
                  {node.label}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {activeNode && (
        <div className="rounded-xl border border-ink/12 bg-canvas/85 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-warm">
                {activeNode.layer}
              </span>
              <h3 className="font-display text-base font-bold text-ink">
                {activeNode.label}
              </h3>
            </div>
            <button
              type="button"
              onClick={() =>
                openNovaWithQuery(
                  `Explain the responsibilities, data flow, and trade-offs of "${activeNode.label}" in ${projectTitle}.`,
                  projectSlug
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-accent/35 bg-accent/10 px-3 py-1.5 font-mono text-[11px] text-accent hover:bg-accent/20"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Ask NOVA About Component
            </button>
          </div>
          <p className="text-sm leading-relaxed text-muted">{activeNode.role}</p>
          {activeNode.stack && activeNode.stack.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeNode.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded border border-ink/12 bg-surface px-2.5 py-0.5 font-mono text-[11px] text-ink"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
