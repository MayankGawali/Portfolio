'use client';

import DecryptedText from "@/components/react-bits/DecryptedText";

export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
}: {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-12 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end border-b border-ink/10 pb-8">
      <div className="lg:col-span-7 space-y-3">
        <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.22em] text-accent uppercase">
          <span className="flex h-5 min-w-5 items-center justify-center rounded border border-accent/40 bg-accent/10 px-1.5 font-semibold">
            {index}
          </span>
          <span className="text-subtle">{"//"}</span>
          <DecryptedText
            text={eyebrow}
            animateOn="view"
            speed={30}
            maxIterations={8}
            className="text-accent"
            encryptedClassName="text-subtle"
          />
        </div>
        <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
          {title}
        </h2>
      </div>
      {description && (
        <p className="lg:col-span-5 text-sm sm:text-base leading-relaxed text-muted">
          {description}
        </p>
      )}
    </div>
  );
}
