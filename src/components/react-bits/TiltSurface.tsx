'use client';

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useRef, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function TiltSurface({
  children,
  className,
  maxTilt = 6,
  cursorMode,
  cursorLabel,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  cursorMode?: string;
  cursorLabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const prefersReduced = useReducedMotion();

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(py, [0, 1], [maxTilt, -maxTilt]), {
    stiffness: 220,
    damping: 26,
  });
  const rotateY = useSpring(useTransform(px, [0, 1], [-maxTilt, maxTilt]), {
    stiffness: 220,
    damping: 26,
  });

  function handleEnter() {
    if (prefersReduced || !ref.current) return;
    rectRef.current = ref.current.getBoundingClientRect();
  }

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReduced) return;
    const rect = rectRef.current || ref.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    rectRef.current = rect;
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  }

  function handleLeave() {
    rectRef.current = null;
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <motion.div
      ref={ref}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      data-cursor={cursorMode}
      data-cursor-label={cursorLabel}
      style={
        prefersReduced
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 1000,
              transformStyle: "preserve-3d",
            }
      }
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}
