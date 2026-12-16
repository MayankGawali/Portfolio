'use client';

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

const HarmonicAstrolabeCanvas = dynamic(
  () => import("@/components/portfolio/HarmonicAstrolabeCanvas"),
  {
    ssr: false,
    loading: () => <StaticAstrolabeFallback />,
  }
);

function StaticAstrolabeFallback() {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 360 360"
        className="h-[88%] w-[88%] text-ink/70"
        fill="none"
      >
        <circle
          cx="180"
          cy="180"
          r="142"
          stroke="rgba(56, 232, 198, 0.38)"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
        <ellipse
          cx="180"
          cy="180"
          rx="140"
          ry="56"
          transform="rotate(-24 180 180)"
          stroke="rgba(229, 181, 103, 0.42)"
          strokeWidth="1"
        />
        <ellipse
          cx="180"
          cy="180"
          rx="124"
          ry="44"
          transform="rotate(32 180 180)"
          stroke="rgba(244, 240, 232, 0.25)"
          strokeWidth="1"
        />
        <polygon
          points="180,96 254,142 254,218 180,264 106,218 106,142"
          stroke="rgba(244, 240, 232, 0.48)"
          strokeWidth="1.2"
        />
        <polygon
          points="180,132 220,180 180,228 140,180"
          stroke="#38e8c6"
          strokeWidth="1.4"
          fill="rgba(56, 232, 198, 0.1)"
        />
        <circle cx="180" cy="180" r="4" fill="#38e8c6" />
      </svg>
    </div>
  );
}

export function HeroOrbitalWrapper() {
  const prefersReduced = useReducedMotion();
  const [enableWebGL, setEnableWebGL] = useState(false);

  useEffect(() => {
    const isDesktopViewport = window.matchMedia("(min-width: 768px)").matches;
    const canvas = document.createElement("canvas");
    const hasWebGL = Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
    const id = requestAnimationFrame(() => {
      setEnableWebGL(Boolean(isDesktopViewport && hasWebGL && !prefersReduced));
    });
    return () => cancelAnimationFrame(id);
  }, [prefersReduced]);

  return (
    <div className="relative aspect-square w-full max-w-[440px] mx-auto">
      {/* Atmospheric halo */}
      <div
        className="pointer-events-none absolute inset-6 rounded-full bg-radial from-accent/15 via-transparent to-transparent blur-2xl"
        aria-hidden="true"
      />
      {/* Corner calibration brackets */}
      <div className="pointer-events-none absolute inset-0 border border-ink/10 rounded-2xl">
        <span className="absolute -top-px -left-px h-4 w-4 border-t border-l border-accent/70" />
        <span className="absolute -top-px -right-px h-4 w-4 border-t border-r border-accent/70" />
        <span className="absolute -bottom-px -left-px h-4 w-4 border-b border-l border-accent/70" />
        <span className="absolute -bottom-px -right-px h-4 w-4 border-b border-r border-accent/70" />
      </div>

      <div className="absolute top-3 left-4 right-4 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-subtle uppercase pointer-events-none z-10">
        <span>SYS // ASTROLABE.01</span>
        <span className="text-accent/80">
          {enableWebGL ? "3D TELEMETRY" : "VECTOR MODE"}
        </span>
      </div>

      {enableWebGL ? (
        <HarmonicAstrolabeCanvas reducedMotion={Boolean(prefersReduced)} />
      ) : (
        <StaticAstrolabeFallback />
      )}

      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-subtle pointer-events-none z-10">
        <span>ARCHITECTURE // UI // DATA</span>
        <span>READY</span>
      </div>
    </div>
  );
}
