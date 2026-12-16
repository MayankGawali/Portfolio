'use client';

import { useEffect, useRef, useState } from "react";
import { usePortfolioExperience } from "@/lib/experience-context";

type CursorMode =
  | "default"
  | "link"
  | "button"
  | "project"
  | "image"
  | "media"
  | "architecture"
  | "drag"
  | "text"
  | "hidden";

type CursorMeta = {
  mode: CursorMode;
  label: string;
};

const MODE_DEFAULT_LABEL: Partial<Record<CursorMode, string>> = {
  project: "VIEW PROJECT",
  image: "EXPLORE",
  media: "PLAY",
  architecture: "INSPECT",
  drag: "DRAG",
};

function resolveCursorMeta(target: EventTarget | null): CursorMeta {
  if (!(target instanceof Element)) {
    return { mode: "default", label: "" };
  }

  // Respect form fields, code blocks, and selectable prose inputs
  const textEl = target.closest(
    "input, textarea, select, [contenteditable='true'], [data-cursor='text']"
  );
  if (textEl) {
    return { mode: "text", label: "" };
  }

  const annotated = target.closest("[data-cursor]");
  if (annotated) {
    const rawMode = (annotated.getAttribute("data-cursor") || "default") as CursorMode;
    const customLabel = annotated.getAttribute("data-cursor-label");
    return {
      mode: rawMode,
      label: customLabel || MODE_DEFAULT_LABEL[rawMode] || "",
    };
  }

  const interactiveBtn = target.closest("button, [role='button']");
  if (interactiveBtn) {
    return { mode: "button", label: "" };
  }

  const anchor = target.closest("a[href]");
  if (anchor) {
    return { mode: "link", label: "" };
  }

  return { mode: "default", label: "" };
}

export function ContextualCursor() {
  const { cursorEnabled } = usePortfolioExperience();
  const [eligible, setEligible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const glowRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const pointerQuery = window.matchMedia("(pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const evaluate = () => {
      // Activate exclusively for mouse/trackpad (fine pointer); adapts motion when reduced-motion is set.
      setEligible(cursorEnabled && pointerQuery.matches);
      setReducedMotion(motionQuery.matches);
    };

    evaluate();
    pointerQuery.addEventListener("change", evaluate);
    motionQuery.addEventListener("change", evaluate);
    return () => {
      pointerQuery.removeEventListener("change", evaluate);
      motionQuery.removeEventListener("change", evaluate);
    };
  }, [cursorEnabled]);

  useEffect(() => {
    const root = document.documentElement;
    if (!eligible) {
      root.classList.remove("custom-cursor-active");
      return;
    }

    root.classList.add("custom-cursor-active");

    const targetPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { x: targetPos.x, y: targetPos.y };
    const dotPos = { x: targetPos.x, y: targetPos.y };
    const glowPos = { x: targetPos.x, y: targetPos.y };
    let visible = false;
    let isPressed = false;
    let meta: CursorMeta = { mode: "default", label: "" };
    let rafId = 0;

    const applyVisualState = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      const badge = badgeRef.current;
      const glow = glowRef.current;
      if (!dot || !ring || !badge || !glow) return;

      const isHidden = !visible || meta.mode === "hidden";
      const isTextMode = meta.mode === "text";

      dot.style.opacity = isHidden ? "0" : "1";
      ring.style.opacity = isHidden || isTextMode ? "0" : "1";
      glow.style.opacity = isHidden ? "0" : "1";

      // Morph precision core into a crisp vertical caret over inputs/textareas so system I-beam is never missed
      if (isTextMode) {
        dot.style.width = "2px";
        dot.style.height = "18px";
        dot.style.borderRadius = "1px";
        dot.style.backgroundColor = "var(--text-primary)";
      } else if (meta.mode === "button") {
        dot.style.width = "7px";
        dot.style.height = "7px";
        dot.style.borderRadius = "9999px";
        dot.style.backgroundColor = "var(--accent-warm)";
      } else {
        dot.style.width = "6px";
        dot.style.height = "6px";
        dot.style.borderRadius = "9999px";
        dot.style.backgroundColor = "var(--accent)";
      }

      const hasPill = Boolean(meta.label) && !isTextMode;
      if (hasPill) {
        badge.textContent = meta.label;
        badge.style.opacity = isHidden ? "0" : "1";
        badge.style.transform = isPressed ? "scale(0.94)" : "scale(1)";
      } else {
        badge.style.opacity = "0";
      }

      let ringSize = 30;
      let borderColor = "color-mix(in srgb, var(--accent) 50%, transparent)";
      let bgColor = "transparent";

      if (meta.mode === "link") {
        ringSize = 42;
        borderColor = "color-mix(in srgb, var(--accent) 82%, transparent)";
        bgColor = "color-mix(in srgb, var(--accent) 7%, transparent)";
      } else if (meta.mode === "button") {
        ringSize = 46;
        borderColor = "color-mix(in srgb, var(--accent-warm) 78%, transparent)";
        bgColor = "color-mix(in srgb, var(--accent-warm) 9%, transparent)";
      } else if (hasPill) {
        ringSize = 56;
        borderColor = "color-mix(in srgb, var(--accent) 74%, transparent)";
        bgColor = "color-mix(in srgb, var(--accent) 8%, transparent)";
      }

      if (isPressed) {
        ringSize = Math.round(ringSize * 0.84);
      }

      ring.style.width = `${ringSize}px`;
      ring.style.height = `${ringSize}px`;
      ring.style.borderColor = borderColor;
      ring.style.backgroundColor = bgColor;
    };

    const tick = () => {
      const dx = targetPos.x - ringPos.x;
      const dy = targetPos.y - ringPos.y;
      const velocity = reducedMotion ? 0 : Math.min(18, Math.hypot(dx, dy) * 0.25);

      const dotLerp = reducedMotion ? 1 : 0.55;
      const ringLerp = reducedMotion ? 1 : 0.2;
      const glowLerp = reducedMotion ? 1 : 0.12;

      ringPos.x += dx * ringLerp;
      ringPos.y += dy * ringLerp;
      dotPos.x += (targetPos.x - dotPos.x) * dotLerp;
      dotPos.y += (targetPos.y - dotPos.y) * dotLerp;
      glowPos.x += (targetPos.x - glowPos.x) * glowLerp;
      glowPos.y += (targetPos.y - glowPos.y) * glowLerp;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0) translate(-50%, -50%) scale(${isPressed ? 0.78 : 1})`;
      }
      if (ringRef.current) {
        const stretch = 1 + velocity * 0.012;
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(1)}deg) scale(${stretch.toFixed(3)}, ${(1 / Math.sqrt(stretch)).toFixed(3)})`;
      }
      if (badgeRef.current) {
        badgeRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y - 38}px, 0) translate(-50%, -50%)`;
      }
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${glowPos.x}px, ${glowPos.y}px, 0) translate(-50%, -50%)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const updatePointer = (clientX: number, clientY: number, target: EventTarget | null) => {
      targetPos.x = clientX;
      targetPos.y = clientY;
      if (!visible) {
        // Snap immediately on first entry so cursor doesn't fly across screen from center
        ringPos.x = clientX;
        ringPos.y = clientY;
        dotPos.x = clientX;
        dotPos.y = clientY;
        glowPos.x = clientX;
        glowPos.y = clientY;
        visible = true;
      }
      meta = resolveCursorMeta(target);
      applyVisualState();
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY, e.target);
    };

    const onMouseMove = (e: MouseEvent) => {
      updatePointer(e.clientX, e.clientY, e.target);
    };

    const onPointerDown = (e: PointerEvent) => {
      isPressed = true;
      updatePointer(e.clientX, e.clientY, e.target);
    };

    const onPointerUp = () => {
      isPressed = false;
      applyVisualState();
    };

    const onPointerLeave = () => {
      visible = false;
      applyVisualState();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    root.addEventListener("mouseleave", onPointerLeave, { passive: true });

    rafId = window.requestAnimationFrame(tick);

    return () => {
      root.classList.remove("custom-cursor-active");
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("blur", onPointerLeave);
      root.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [eligible, reducedMotion]);

  if (!eligible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Subtle atmospheric cursor lighting */}
      <div
        ref={glowRef}
        className="fixed top-0 left-0 h-[320px] w-[320px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(56,232,198,0.08) 0%, rgba(56,232,198,0.02) 45%, transparent 72%)",
        }}
      />

      {/* Spring trailing halo */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-8 w-8 rounded-full border opacity-0 transition-[width,height,border-color,background-color,opacity] duration-150 ease-out will-change-transform"
        style={{
          borderColor: "rgba(56, 232, 198, 0.45)",
        }}
      />

      {/* Precision pointer core */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-accent opacity-0 shadow-[0_0_10px_rgba(56,232,198,0.85)] transition-[width,height,border-radius,background-color,opacity] duration-150 will-change-transform"
      />

      {/* Contextual interaction pill */}
      <div
        ref={badgeRef}
        className="fixed top-0 left-0 whitespace-nowrap rounded-full border border-accent/45 bg-canvas/92 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.18em] text-accent opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-150 will-change-transform"
      />
    </div>
  );
}
