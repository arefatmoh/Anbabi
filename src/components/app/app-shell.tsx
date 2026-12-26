"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

import { AppIcon } from "@/components/app/app-icons";
import type { AppIconName } from "@/components/app/app-icons";
import { InstallAppButton } from "@/components/pwa/install-app-button";
import { assets } from "@/lib/assets";
import type { Announcement } from "@/lib/content-types";
import { useReaderState } from "@/lib/reader/store";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string; icon: AppIconName };

const navItems: readonly NavItem[] = [
  { label: "Home", href: "/app", icon: "home" },
  { label: "Library", href: "/app/library", icon: "library" },
  { label: "Cycle", href: "/app/cycle", icon: "cycle" },
  { label: "Activities", href: "/app/activities", icon: "activities" },
  { label: "Profile", href: "/app/profile", icon: "profile" },
];

const SEEN_KEY = "anbabi:seen-notifications";

function isActive(pathname: string, href: string) {
  return href === "/app" ? pathname === "/app" : pathname.startsWith(href);
}

function pageTitle(pathname: string) {
  return navItems.find((item) => item.href !== "/app" && pathname.startsWith(item.href))?.label ?? "Home";
}

function ProfileBadge({ className }: { className?: string }) {
  const { profile } = useReaderState();
  const initial = profile.name.trim().charAt(0).toUpperCase() || "R";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-brand-orange font-display inline-flex size-10 items-center justify-center rounded-full text-lg text-white",
        className,
      )}
    >
      {initial}
    </span>
  );
}

const seenListeners = new Set<() => void>();

function subscribeSeen(listener: () => void) {
  seenListeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    seenListeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readSeen() {
  try {
    return window.localStorage.getItem(SEEN_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function parseSeen(raw: string | null): string[] | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function Notifications({ items }: { items: readonly Announcement[] }) {
  const [open, setOpen] = useState(false);
  const seenRaw = useSyncExternalStore(subscribeSeen, readSeen, () => null);
  const seen = useMemo(() => parseSeen(seenRaw), [seenRaw]);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function close(event: MouseEvent | KeyboardEvent) {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !panelRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const unseen = seen === null ? 0 : items.filter((item) => !seen.includes(item.id)).length;

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next) {
      try {
        window.localStorage.setItem(SEEN_KEY, JSON.stringify(items.map((item) => item.id)));
      } catch {
        // Storage unavailable: the badge stays, which is harmless.
      }
      seenListeners.forEach((listener) => listener());
    }
  }

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={unseen ? `Notifications, ${unseen} new` : "Notifications"}
        className="app-icon-button relative"
      >
        <AppIcon name="bell" />
        {unseen > 0 ? (
          <span className="bg-danger absolute top-1.5 right-1.5 inline-flex size-4 items-center justify-center rounded-full text-[0.6rem] font-bold text-white">
            {unseen}
          </span>
        ) : null}
      </button>
      {open ? (
        <div className="app-popover absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))]">
          <p className="border-ink/10 border-b px-4 py-3 text-sm font-bold">Updates from the circle</p>
          <ul className="max-h-80 overflow-y-auto py-1">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href.startsWith("/voices/") ? item.href.replace("/voices/", "/app/read/") : item.href}
                  onClick={() => setOpen(false)}
                  className="hover:bg-peach/40 block px-4 py-3 text-sm"
                >
                  <span className="text-brand-orange-deep block text-xs font-bold">{item.label}</span>
                  {item.text}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function AppShell({
  children,
  notifications,
  cycleTitle,
  cycleStepIds,
}: {
  children: ReactNode;
  notifications: readonly Announcement[];
  cycleTitle: string;
  cycleStepIds: readonly string[];
}) {
  const pathname = usePathname();
  const state = useReaderState();
  // null follows the screen size: icon rail on tablets, full sidebar on desktop.
  const [collapsed, setCollapsed] = useState<boolean | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const focusMode =
    pathname === "/app/book" ||
    pathname.startsWith("/app/read") ||
    pathname.startsWith("/app/uploads/");

  useEffect(() => {
    if (focusMode) return;
    function onScroll() {
      setScrolled(window.scrollY > 72);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [focusMode]);

  if (focusMode) {
    return <main id="main-content">{children}</main>;
  }

  const done = cycleStepIds.filter((id) => state.checkIns[id]).length;
  const percent = cycleStepIds.length ? Math.round((done / cycleStepIds.length) * 100) : 0;
  const widthClass =
    collapsed === null ? "md:w-[5.25rem] lg:w-64" : collapsed ? "md:w-[5.25rem]" : "md:w-64";
  const labelClass = collapsed === null ? "md:sr-only lg:not-sr-only" : collapsed ? "md:sr-only" : "";
  const blockClass = collapsed === null ? "md:hidden lg:block" : collapsed ? "md:hidden" : "";

  return (
    <div className="app-root bg-paper min-h-dvh md:flex">
      {/* Sidebar: tablet and desktop */}
      <aside
        className={cn(
          "border-ink/10 bg-cream sticky top-0 hidden h-dvh shrink-0 flex-col border-r transition-[width] duration-200 md:flex",
          widthClass,
        )}
      >
        <div className="flex h-20 items-center px-4">
          <Link href="/app" aria-label="Anbabi reader home" className="focus-visible:outline-brand-orange rounded-lg focus-visible:outline-3">
            <Image src={assets.brand.logoPrimary} alt="" width={306} height={238} className="h-auto w-14" priority />
          </Link>
        </div>

        <nav aria-label="App navigation" className="flex-1 overflow-y-auto px-3">
          <ul className="grid gap-1">
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    title={item.label}
                    className={cn("app-nav-link", active && "app-nav-link-active")}
                  >
                    <AppIcon name={item.icon} className="size-[1.35rem] shrink-0" />
                    <span className={labelClass}>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <Link
            href="/app/cycle"
            className={cn("border-ink/10 hover:border-brand-orange mt-6 rounded-2xl border bg-white p-4 transition", blockClass)}
          >
            <span className="text-brand-orange-deep block text-xs font-bold tracking-[0.12em] uppercase">This cycle</span>
            <span className="font-display mt-1 block text-lg leading-tight">{cycleTitle}</span>
            {cycleStepIds.length > 0 ? (
            <>
            <span className="bg-peach/60 mt-3 block h-2 overflow-hidden rounded-full">
              <span className="bg-brand-orange block h-full rounded-full transition-[width]" style={{ width: `${percent}%` }} />
            </span>
            <span className="text-ink/65 mt-2 block text-xs">
              {done} of {cycleStepIds.length} weeks checked in
            </span>
            </>
            ) : null}
          </Link>
        </nav>

        <div className="border-ink/10 grid gap-1 border-t p-3">
          <InstallAppButton className="app-nav-link" labelClassName={labelClass} />
          <Link href="/" className="app-nav-link" title="Back to website">
            <AppIcon name="globe" className="size-[1.35rem] shrink-0" />
            <span className={labelClass}>Back to website</span>
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((current) => !(current ?? (window.innerWidth < 1024)))}
            className="app-nav-link"
            aria-label="Toggle sidebar"
            title="Toggle sidebar"
          >
            <AppIcon name="sidebar" className="size-[1.35rem] shrink-0" />
            <span className={labelClass}>Collapse</span>
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Top bar */}
        <header className="bg-paper/90 border-ink/10 sticky top-0 z-40 border-b backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-3 px-4 sm:px-6 md:h-20 lg:px-10">
            <Link href="/app" aria-label="Anbabi reader home" className="md:hidden">
              <Image src={assets.brand.mark} alt="" width={305} height={199} className="h-auto w-11" priority />
            </Link>
            {/* Each screen has its own large heading; this compact title appears once it scrolls away. */}
            <p
              aria-hidden="true"
              className={cn(
                "font-display text-xl transition-opacity duration-200 md:hidden",
                scrolled ? "opacity-100" : "opacity-0",
              )}
            >
              {pageTitle(pathname)}
            </p>

            <form action="/app/library" role="search" className="hidden flex-1 md:block">
              <label className="border-ink/15 focus-within:border-brand-orange flex h-11 max-w-md items-center gap-2 rounded-full border bg-white px-4 transition">
                <AppIcon name="search" className="text-ink/50 size-5" />
                <span className="sr-only">Search books and articles</span>
                <input
                  name="q"
                  type="search"
                  placeholder="Search books and articles"
                  className="placeholder:text-ink/45 w-full bg-transparent text-sm outline-none"
                />
              </label>
            </form>

            <div className="ml-auto flex items-center gap-1 sm:gap-2">
              <Link href="/app/library#search" aria-label="Search" className="app-icon-button md:hidden">
                <AppIcon name="search" />
              </Link>
              <Notifications items={notifications} />
              <Link href="/app/cycle" className="bg-ink text-cream hover:bg-charcoal ml-1 hidden h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition lg:inline-flex">
                <AppIcon name="book" className="size-4" />
                Continue reading
              </Link>
              <Link href="/app/profile" aria-label="Your profile" className="ml-1 hidden rounded-full md:inline-flex">
                <ProfileBadge />
              </Link>
            </div>
          </div>
        </header>

        <main id="main-content" className="mx-auto max-w-[90rem] px-4 pt-5 pb-28 sm:px-6 md:pt-8 md:pb-14 lg:px-10">
          {children}
        </main>
      </div>

      {/* Bottom navigation: phones */}
      <nav aria-label="App navigation" className="app-bottom-nav md:hidden">
        <ul className="grid grid-cols-5">
          {navItems.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn("app-bottom-link", active && "app-bottom-link-active")}
                >
                  <AppIcon name={item.icon} className="size-6" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
