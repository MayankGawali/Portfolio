'use client';

import { motion } from "motion/react";
import Link from "next/link";
import DecryptedText from "@/components/react-bits/DecryptedText";

export function PageIntroBanner({
  index,
  eyebrow,
  title,
  description,
  breadcrumbLabel,
}: {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbLabel: string;
}) {
  return (
    <section className="relative overflow-hidden bg-architectural-grid border-b border-ink/10 pt-28 pb-12 sm:pt-32 sm:pb-16">
      <div
        className="pointer-events-none absolute -top-28 right-1/4 h-[360px] w-[360px] rounded-full bg-accent/10 blur-[120px]"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-mono text-xs text-subtle"
        >
          <Link href="/" className="hover:text-accent transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-ink">{breadcrumbLabel}</span>
        </nav>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.22em] text-accent uppercase">
              <span>{index}</span>
              <span className="text-subtle">{"//"}</span>
              <DecryptedText
                text={eyebrow}
                animateOn="view"
                speed={24}
                maxIterations={6}
                className="text-accent"
                encryptedClassName="text-subtle"
              />
            </div>
            <motion.h1
              initial={{ opacity: 0.9, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="text-gradient-accent font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-[1.02]"
            >
              {title}
            </motion.h1>
          </div>
          <p className="lg:col-span-4 text-sm sm:text-base leading-relaxed text-muted">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
