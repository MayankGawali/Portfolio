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
  magnetRect: DOMRect | null;
};

const MODE_DEFAULT_LABEL: Partial<Record<CursorMode, string>> = {
  project: "VIEW",
  image: "EXPLORE",
  media: "PLAY",
  architecture: "OPEN",
  drag: "DRAG",
  link: "OPEN",
};

const TRAIL_COUNT = 5;

function resolveCursorMeta(target: EventTarget | null): CursorMeta {
  if (!(target instanceof Element)) {
    return { mode: "default", label: "", magnetRect: null };
  }

  const textEl = target.closest(
    "input, textarea, select, [contenteditable='true'], [data-cursor='text']"
  );
  if (textEl) {
    return { mode: "text", label: "", magnetRect: null };
  }

  const annotated = target.closest("[data-cursor]");
  if (annotated) {
    const rawMode = (annotated.getAttribute("data-cursor") || "default") as CursorMode;
    const customLabel = annotated.getAttribute("data-cursor-label");
    return {
      mode: rawMode,
      label: customLabel || MODE_DEFAULT_LABEL[rawMode] || "",
      magnetRect: annotated.getBoundingClientRect(),
    };
  }

  const interactiveBtn = target.closest("button, [role='button']");
  if (interactiveBtn) {
    return {
      mode: "button",
      label: "",
      magnetRect: interactiveBtn.getBoundingClientRect(),
    };
  }

  const anchor = target.closest("a[href]");
  if (anchor) {
    const href = anchor.getAttribute("href") || "";
    const isExternal = href.startsWith("http") || href.startsWith("mailto:");
    return {
      mode: "link",
      label: isExternal ? "CONNECT" : "",
      magnetRect: anchor.getBoundingClientRect(),
    };
  }

  return { mode: "default", label: "", magnetRect: null };
}

export function ContextualCursor() {
  const { prefs, cursorEnabled } = usePortfolioExperience();
  const [eligible, setEligible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const glowRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const crosshairRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);
  const trailRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const pointerQuery = window.matchMedia("(pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const evaluate = () => {
      setEligible(cursorEnabled && pointerQuery.matches);
      setReducedMotion(motionQuery.matches || prefs.motionLevel === "reduced");
    };

    evaluate();
    pointerQuery.addEventListener("change", evaluate);
    motionQuery.addEventListener("change", evaluate);
    return () => {
      pointerQuery.removeEventListener("change", evaluate);
      motionQuery.removeEventListener("change", evaluate);
    };
  }, [cursorEnabled, prefs.motionLevel]);

  useEffect(() => {
    const root = document.documentElement;
    if (!eligible) {
      root.classList.remove("custom-cursor-active");
      return;
    }

    root.classList.add("custom-cursor-active");

    const style = prefs.cursorStyle;
    const sizeScale = prefs.cursorSize;
    const intensity = reducedMotion ? 0 : prefs.cursorIntensity;
    const useTrail =
      !reducedMotion &&
      (style === "trail" || (style === "premium" && prefs.cursorTrail));
    const useMagnetic =
      !reducedMotion &&
      (style === "magnetic" || (style === "premium" && prefs.cursorMagnetic));
    const useRing =
      style === "dot-ring" || style === "magnetic" || style === "premium";
    const useCrosshair = style === "crosshair";
    const showSpotlight =
      prefs.spotlightIntensity > 0 &&
      (style === "spotlight" || style === "premium");

    const targetPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { x: targetPos.x, y: targetPos.y };
    const dotPos = { x: targetPos.x, y: targetPos.y };
    const glowPos = { x: targetPos.x, y: targetPos.y };
    const trailNodes = Array.from({ length: TRAIL_COUNT }, () => ({
      x: targetPos.x,
      y: targetPos.y,
    }));

    let visible = false;
    let isPressed = false;
    let ringScale = 0.56 * sizeScale;
    let lastTarget: EventTarget | null = null;
    let meta: CursorMeta = { mode: "default", label: "", magnetRect: null };
    let rafId = 0;

    const applyVisualState = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      const crosshair = crosshairRef.current;
      const badge = badgeRef.current;
      const glow = glowRef.current;
      if (!dot || !ring || !crosshair || !badge || !glow) return;

      const isHidden = !visible || meta.mode === "hidden";
      const isTextMode = meta.mode === "text";

      dot.style.opacity = isHidden ? "0" : "1";
      ring.style.opacity = isHidden || isTextMode || !useRing ? "0" : "1";
      crosshair.style.opacity =
        isHidden || isTextMode || !useCrosshair ? "0" : "1";
      glow.style.opacity =
        isHidden || !showSpotlight ? "0" : String(prefs.spotlightIntensity);

      for (let i = 0; i < TRAIL_COUNT; i++) {
        const el = trailRefs.current[i];
        if (!el) continue;
        el.style.opacity =
          isHidden || isTextMode || !useTrail
            ? "0"
            : String((1 - i / TRAIL_COUNT) * 0.42);
      }

      if (isTextMode) {
        dot.style.width = "2px";
        dot.style.height = `${Math.round(18 * sizeScale)}px`;
        dot.style.borderRadius = "1px";
        dot.style.backgroundColor = "var(--text-primary)";
      } else if (meta.mode === "button") {
        const px = Math.round(7 * sizeScale);
        dot.style.width = `${px}px`;
        dot.style.height = `${px}px`;
        dot.style.borderRadius = "9999px";
        dot.style.backgroundColor = "var(--accent-warm)";
      } else {
        const base = style === "minimal-dot" ? 9 : 6;
        const px = Math.round(base * sizeScale);
        dot.style.width = `${px}px`;
        dot.style.height = `${px}px`;
        dot.style.borderRadius = "9999px";
        dot.style.backgroundColor = "var(--accent)";
      }

      const showPill =
        Boolean(meta.label) &&
        !isTextMode &&
        (style === "premium" || style === "magnetic" || style === "crosshair");
      if (showPill) {
        if (badge.textContent !== meta.label) badge.textContent = meta.label;
        badge.style.opacity = isHidden ? "0" : "1";
      } else {
        badge.style.opacity = "0";
      }

      // Compute GPU scale ratio relative to fixed 56px ring element (zero layout reflow)
      let desiredSize = 30 * sizeScale;
      let borderColor = "color-mix(in srgb, var(--accent) 52%, transparent)";
      let bgColor = "transparent";

      if (meta.mode === "link") {
        desiredSize = 42 * sizeScale;
        borderColor = "color-mix(in srgb, var(--accent) 82%, transparent)";
        bgColor = "color-mix(in srgb, var(--accent) 7%, transparent)";
      } else if (meta.mode === "button") {
        desiredSize = 46 * sizeScale;
        borderColor = "color-mix(in srgb, var(--accent-warm) 78%, transparent)";
        bgColor = "color-mix(in srgb, var(--accent-warm) 9%, transparent)";
      } else if (showPill) {
        desiredSize = 56 * sizeScale;
        borderColor = "color-mix(in srgb, var(--accent) 74%, transparent)";
        bgColor = "color-mix(in srgb, var(--accent) 8%, transparent)";
      }

      if (isPressed) desiredSize *= 0.84;
      ringScale = desiredSize / 56;
      ring.style.borderColor = borderColor;
      ring.style.backgroundColor = bgColor;
    };

    const tick = () => {
      rafId = 0;
      let desiredRingX = targetPos.x;
      let desiredRingY = targetPos.y;

      if (useMagnetic && meta.magnetRect) {
        const cx = meta.magnetRect.left + meta.magnetRect.width / 2;
        const cy = meta.magnetRect.top + meta.magnetRect.height / 2;
        const pull = style === "magnetic" ? 0.35 : 0.2;
        desiredRingX = targetPos.x + (cx - targetPos.x) * pull;
        desiredRingY = targetPos.y + (cy - targetPos.y) * pull;
      }

      const dx = desiredRingX - ringPos.x;
      const dy = desiredRingY - ringPos.y;
      const dotDx = targetPos.x - dotPos.x;
      const dotDy = targetPos.y - dotPos.y;
      const glowDx = targetPos.x - glowPos.x;
      const glowDy = targetPos.y - glowPos.y;

      const dotLerp = reducedMotion ? 1 : 0.6;
      const ringLerp = reducedMotion ? 1 : Math.min(0.45, 0.22 + intensity * 0.04);
      const glowLerp = reducedMotion ? 1 : 0.16;

      ringPos.x += dx * ringLerp;
      ringPos.y += dy * ringLerp;
      dotPos.x += dotDx * dotLerp;
      dotPos.y += dotDy * dotLerp;
      glowPos.x += glowDx * glowLerp;
      glowPos.y += glowDy * glowLerp;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0) translate(-50%, -50%) scale(${isPressed ? 0.78 : 1})`;
      }
      if (ringRef.current && useRing) {
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;
      }
      if (crosshairRef.current && useCrosshair) {
        crosshairRef.current.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0) translate(-50%, -50%) scale(${isPressed ? 0.85 : sizeScale})`;
      }
      if (badgeRef.current && meta.label) {
        badgeRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y - Math.round(36 * sizeScale)}px, 0) translate(-50%, -50%)`;
      }
      if (glowRef.current && showSpotlight) {
        glowRef.current.style.transform = `translate3d(${glowPos.x}px, ${glowPos.y}px, 0) translate(-50%, -50%)`;
      }

      let trailDelta = 0;
      if (useTrail) {
        let prevX = dotPos.x;
        let prevY = dotPos.y;
        for (let i = 0; i < TRAIL_COUNT; i++) {
          const node = trailNodes[i];
          const nx = (prevX - node.x) * 0.44;
          const ny = (prevY - node.y) * 0.44;
          node.x += nx;
          node.y += ny;
          trailDelta += Math.abs(nx) + Math.abs(ny);
          prevX = node.x;
          prevY = node.y;
          const el = trailRefs.current[i];
          if (el) {
            const s = (1 - i / (TRAIL_COUNT + 1)) * sizeScale;
            el.style.transform = `translate3d(${node.x}px, ${node.y}px, 0) translate(-50%, -50%) scale(${s.toFixed(2)})`;
          }
        }
      }

      // Sleep rAF when cursor is idle so resting pages consume 0% CPU
      const remaining =
        Math.abs(dx) +
        Math.abs(dy) +
        Math.abs(dotDx) +
        Math.abs(dotDy) +
        (showSpotlight ? Math.abs(glowDx) + Math.abs(glowDy) : 0) +
        trailDelta;

      if (!reducedMotion && visible && remaining > 0.35) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      targetPos.x = e.clientX;
      targetPos.y = e.clientY;
      if (!visible) {
        ringPos.x = e.clientX;
        ringPos.y = e.clientY;
        dotPos.x = e.clientX;
        dotPos.y = e.clientY;
        glowPos.x = e.clientX;
        glowPos.y = e.clientY;
        for (const n of trailNodes) {
          n.x = e.clientX;
          n.y = e.clientY;
        }
        visible = true;
        lastTarget = null;
      }
      if (e.target !== lastTarget) {
        lastTarget = e.target;
        meta = resolveCursorMeta(e.target);
        applyVisualState();
      }
      ensureLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      isPressed = true;
      targetPos.x = e.clientX;
      targetPos.y = e.clientY;
      if (e.target !== lastTarget) {
        lastTarget = e.target;
        meta = resolveCursorMeta(e.target);
      }
      applyVisualState();
      ensureLoop();
    };

    const onPointerUp = () => {
      isPressed = false;
      applyVisualState();
      ensureLoop();
    };

    const onPointerLeave = () => {
      visible = false;
      lastTarget = null;
      applyVisualState();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    root.addEventListener("mouseleave", onPointerLeave, { passive: true });

    return () => {
      root.classList.remove("custom-cursor-active");
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("blur", onPointerLeave);
      root.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [
    eligible,
    reducedMotion,
    prefs.cursorStyle,
    prefs.cursorSize,
    prefs.cursorIntensity,
    prefs.cursorTrail,
    prefs.cursorMagnetic,
    prefs.spotlightIntensity,
  ]);

  if (!eligible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Pre-composited radial spotlight */}
      <div
        ref={glowRef}
        className="fixed top-0 left-0 h-[300px] w-[300px] rounded-full opacity-0 transition-opacity duration-200 will-change-transform"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--accent) 12%, transparent) 0%, color-mix(in srgb, var(--accent) 3%, transparent) 45%, transparent 72%)",
        }}
      />

      {/* Pooled trail particles */}
      {Array.from({ length: TRAIL_COUNT }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            trailRefs.current[i] = el;
          }}
          className="fixed top-0 left-0 h-2 w-2 rounded-full bg-accent/55 opacity-0 will-change-transform"
        />
      ))}

      {/* Precision crosshair reticle */}
      <div
        ref={crosshairRef}
        className="fixed top-0 left-0 h-8 w-8 opacity-0 transition-opacity duration-150 will-change-transform"
      >
        <span className="absolute left-1/2 top-0 h-2.5 w-[1px] -translate-x-1/2 bg-accent/80" />
        <span className="absolute left-1/2 bottom-0 h-2.5 w-[1px] -translate-x-1/2 bg-accent/80" />
        <span className="absolute top-1/2 left-0 h-[1px] w-2.5 -translate-y-1/2 bg-accent/80" />
        <span className="absolute top-1/2 right-0 h-[1px] w-2.5 -translate-y-1/2 bg-accent/80" />
      </div>

      {/* Fixed 56px ring scaled via GPU transform */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-14 w-14 rounded-full border opacity-0 transition-[border-color,background-color,opacity] duration-150 will-change-transform"
        style={{
          borderColor: "color-mix(in srgb, var(--accent) 50%, transparent)",
        }}
      />

      {/* Precision pointer core */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-accent opacity-0 transition-opacity duration-150 will-change-transform"
      />

      {/* Contextual interaction pill without expensive live backdrop blur */}
      <div
        ref={badgeRef}
        className="fixed top-0 left-0 whitespace-nowrap rounded-full border border-accent/45 bg-surface px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.18em] text-accent opacity-0 shadow-md transition-opacity duration-150 will-change-transform"
      />
    </div>
  );
}
