'use client';

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { ContextualCursor } from "@/components/cursor/ContextualCursor";
import { ExperienceControlPanel } from "@/components/portfolio/ExperienceControlPanel";
import { PortfolioExperienceProvider } from "@/lib/experience-context";
import { ThemeProvider } from "@/lib/theme-context";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <PortfolioExperienceProvider>
          <ContextualCursor />
          <ExperienceControlPanel />
          {children}
        </PortfolioExperienceProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
