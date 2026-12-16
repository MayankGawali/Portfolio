import {
  Atom,
  Blocks,
  Box,
  CheckCircle2,
  Cloud,
  Code,
  Code2,
  Cpu,
  Database,
  Eye,
  FlaskConical,
  GitBranch,
  GitCommitHorizontal,
  Globe,
  HardDrive,
  Layers,
  Mail,
  MessageCircle,
  Network,
  Palette,
  Server,
  Shield,
  Sparkles,
  Terminal,
  Wand2,
  Workflow,
  Zap,
  ExternalLink,
} from "lucide-react";

export function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.58 7.18 9.97.53.1.72-.23.72-.51 0-.25-.01-1.08-.01-1.96-2.92.63-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.53-1.17-1.53-.96-.65.07-.64.07-.64 1.06.07 1.62 1.09 1.62 1.09.94 1.61 2.47 1.15 3.07.88.1-.68.37-1.15.67-1.41-2.33-.26-4.78-1.16-4.78-5.18 0-1.14.41-2.08 1.08-2.81-.11-.27-.47-1.33.1-2.77 0 0 .88-.28 2.89 1.07a10.1 10.1 0 0 1 2.63-.35c.89 0 1.79.12 2.63.35 2.01-1.35 2.89-1.07 2.89-1.07.57 1.44.21 2.5.1 2.77.67.73 1.08 1.67 1.08 2.81 0 4.03-2.45 4.91-4.79 5.17.38.33.71.97.71 1.96 0 1.41-.01 2.55-.01 2.9 0 .28.19.62.73.51A10.5 10.5 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5Z" />
    </svg>
  );
}

export function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

const ICON_MAP = {
  atom: Atom,
  blocks: Blocks,
  box: Box,
  checkcircle: CheckCircle2,
  cloud: Cloud,
  code: Code,
  code2: Code2,
  cpu: Cpu,
  database: Database,
  eye: Eye,
  flask: FlaskConical,
  gitbranch: GitBranch,
  gitcommit: GitCommitHorizontal,
  github: GitHubIcon,
  globe: Globe,
  harddrive: HardDrive,
  layers: Layers,
  layout: Layers,
  linkedin: LinkedInIcon,
  mail: Mail,
  message: MessageCircle,
  network: Network,
  palette: Palette,
  server: Server,
  shield: Shield,
  sparkles: Sparkles,
  terminal: Terminal,
  wand: Wand2,
  workflow: Workflow,
  zap: Zap,
  external: ExternalLink,
} as const;

export function RenderIcon({
  iconKey,
  className = "h-4 w-4",
}: {
  iconKey?: string | null;
  className?: string;
}) {
  const normalized = (iconKey || "code").toLowerCase().trim();
  const Icon =
    ICON_MAP[normalized as keyof typeof ICON_MAP] ?? ICON_MAP.code;
  return <Icon className={className} aria-hidden="true" />;
}
