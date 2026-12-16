import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateRange(
  startDate: string | Date,
  endDate?: string | Date | null,
  isCurrent?: boolean
): string {
  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  });
  const start = fmt.format(new Date(startDate));
  if (isCurrent) return `${start} — Present`;
  if (!endDate) return start;
  return `${start} — ${fmt.format(new Date(endDate))}`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}
