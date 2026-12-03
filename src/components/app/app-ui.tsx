import Link from "next/link";
import type { ReactNode } from "react";

import { AppIcon } from "@/components/app/app-icons";
import type { AppIconName } from "@/components/app/app-icons";
import { BookCoverImage } from "@/components/books/book-cover-image";
import type { MockBook } from "@/lib/content-types";
import { cn } from "@/lib/utils";

export function ProgressRing({
  value,
  size = 84,
  stroke = 8,
  label,
  className,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: ReactNode;
  className?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, value));

  return (
    <div
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${Math.round(clamped * 100)}% complete`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#fed7aa" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f97316"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <span className="font-display absolute text-xl" aria-hidden="true">
        {label ?? `${Math.round(clamped * 100)}%`}
      </span>
    </div>
  );
}

export function PanelTitle({
  title,
  action,
  className,
}: {
  title: string;
  action?: { label: string; href: string };
  className?: string;
}) {
  return (
    <div className={cn("flex items-end justify-between gap-4", className)}>
      <h2 className="font-display text-2xl leading-tight sm:text-[1.7rem]">{title}</h2>
      {action ? (
        <Link
          href={action.href}
          className="text-brand-orange-deep focus-visible:outline-brand-orange shrink-0 rounded text-sm font-bold hover:underline focus-visible:outline-2"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

export function StatTile({
  icon,
  value,
  label,
  className,
}: {
  icon: AppIconName;
  value: ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn("bg-paper flex items-center gap-3 rounded-2xl p-3.5", className)}>
      <span className="bg-peach/70 text-brand-orange-deep inline-flex size-10 shrink-0 items-center justify-center rounded-xl">
        <AppIcon name={icon} />
      </span>
      <span className="min-w-0">
        <span className="font-display block text-2xl leading-none tabular-nums">{value}</span>
        <span className="text-ink/62 mt-1 block truncate text-xs font-semibold">{label}</span>
      </span>
    </div>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("bg-peach/60 block h-1.5 overflow-hidden rounded-full", className)}>
      <span
        className="bg-brand-orange block h-full rounded-full transition-[width] duration-300"
        style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%` }}
      />
    </span>
  );
}

const coverTones: Record<MockBook["coverTone"], string> = {
  charcoal: "bg-charcoal text-cream",
  orange: "bg-brand-orange text-white",
  paper: "bg-peach text-ink",
};

export function AppBookCover({ book, className }: { book: MockBook; className?: string }) {
  const fallback = (
    <span
      className={cn(
        "font-display absolute inset-0 flex items-end p-3 text-base leading-tight",
        coverTones[book.coverTone],
      )}
    >
      {book.coverLabel || book.title}
    </span>
  );

  return (
    <span className={cn("relative block aspect-[2/3] overflow-hidden rounded-lg shadow-[0_6px_16px_rgb(17_17_17/18%)]", className)}>
      {book.coverImage ? (
        <BookCoverImage
          src={book.coverImage.src}
          alt={book.coverImage.alt}
          sizes="(min-width: 1024px) 160px, 30vw"
          className="object-cover"
          fallback={fallback}
        />
      ) : (
        fallback
      )}
    </span>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="border-ink/15 text-ink/65 rounded-2xl border border-dashed px-4 py-5 text-center text-sm leading-6">
      {children}
    </p>
  );
}
