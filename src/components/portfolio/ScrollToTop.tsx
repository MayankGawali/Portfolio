"use client";

import { ArrowUp } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

function subscribeScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

function getScrollVisibility(): boolean {
  return window.scrollY > 640;
}

export function ScrollToTop() {
  const visible = useSyncExternalStore(
    subscribeScroll,
    getScrollVisibility,
    () => false
  );

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll back to top"
      className={cn(
        "fixed bottom-5 left-5 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-surface/95 text-ink shadow-lg backdrop-blur-xl transition-all duration-300 hover:border-accent/50 hover:text-accent",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      )}
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
