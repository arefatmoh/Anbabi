"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { AppIcon } from "@/components/app/app-icons";
import { BrandLogo } from "@/components/brand/brand-logo";
import { TelegramAlertButton } from "@/components/layout/telegram-alert-button";
import { TelegramJoinButton } from "@/components/layout/telegram-join-dialog";
import { InstallAppButton } from "@/components/pwa/install-app-button";
import { Container } from "@/components/ui/container";
import { readerAccountsEnabled } from "@/lib/reader/account-config";
import { useHasSession } from "@/lib/reader/sync";
import { primaryNavigation } from "@/lib/site";
import { cn } from "@/lib/utils";

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-6">
      {open ? (
        <path
          d="m6 6 12 12M18 6 6 18"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M4 7h16M4 12h16M4 17h16"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

/** My reading belongs to logged-in readers. While accounts are off, everyone can open it. */
function useShowReading() {
  const signedIn = useHasSession();
  return signedIn || !readerAccountsEnabled;
}

function HeaderActions({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const signedIn = useHasSession();
  const showReading = useShowReading();
  return (
    <div className={cn("header-actions", className)}>
      {showReading ? (
        <Link href="/app" onClick={onNavigate} className="header-action header-action-ink">
          <AppIcon name="book" className="size-[1.1rem] shrink-0" />
          <span className="xl:hidden">Open my reading space</span>
          <span className="hidden xl:inline">My reading</span>
        </Link>
      ) : null}
      {signedIn ? null : readerAccountsEnabled ? (
        <>
          <Link href="/account/login" onClick={onNavigate} className="header-action header-action-outline">
            Log in
          </Link>
          <Link href="/account/signup" onClick={onNavigate} className="header-action header-action-solid">
            Sign up
          </Link>
        </>
      ) : (
        <>
          <TelegramJoinButton
            label="Log in"
            onOpen={onNavigate}
            className="header-action header-action-outline"
          />
          <TelegramJoinButton
            label="Sign up"
            onOpen={onNavigate}
            className="header-action header-action-solid"
          />
        </>
      )}
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const showReading = useShowReading();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    function updateScrolled() {
      setScrolled(window.scrollY > 8);
    }

    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
    return () => window.removeEventListener("scroll", updateScrolled);
  }, []);

  return (
    // Stays at the top while scrolling, on a plain solid background (no blur or see-through effect).
    // On the home page the bottom line only appears once the page is scrolled.
    <header
      className={cn(
        "bg-paper sticky top-0 z-50 border-b transition-colors",
        pathname === "/" && !scrolled ? "border-transparent" : "border-ink/10",
      )}
    >
      <Container className="flex min-h-16 items-center justify-between gap-5 lg:min-h-[4.25rem]">
        <BrandLogo className="[&_img]:w-[4rem] sm:[&_img]:w-[4.4rem]" />

        <nav aria-label="Primary navigation" className="hidden xl:mx-auto xl:block">
          <ul className="flex items-center gap-1 2xl:gap-4">
            {primaryNavigation.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "font-display focus-visible:outline-brand-orange hover:decoration-brand-orange inline-flex min-h-10 items-center whitespace-nowrap px-2 text-[0.9rem] font-semibold transition hover:underline hover:decoration-2 hover:underline-offset-[6px] focus-visible:outline-3 focus-visible:outline-offset-2",
                      active && "decoration-brand-orange underline decoration-2 underline-offset-[6px]",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* The single Telegram button sits in the header's right corner at every width. */}
        <div className="ml-auto flex items-center gap-2 xl:ml-0 xl:gap-3">
          <InstallAppButton
            label="Install"
            labelClassName="max-[374px]:hidden"
            className="header-install"
          />
          <div className="hidden xl:block">
            <HeaderActions />
          </div>
          {/* Phones and tablets: one tap into the reader app without opening the menu. */}
          {showReading ? (
            <Link href="/app" aria-label="Open my reading space" title="My reading" className="reading-space-button xl:hidden">
              <AppIcon name="book" className="size-[1.35rem]" />
            </Link>
          ) : null}
          <TelegramAlertButton />
        </div>

        <button
          type="button"
          className="border-ink bg-cream focus-visible:outline-brand-orange inline-flex size-11 items-center justify-center rounded-xl border-2 shadow-[2px_2px_0_#111] focus-visible:outline-3 focus-visible:outline-offset-2 xl:hidden"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((current) => !current)}
        >
          <MenuIcon open={menuOpen} />
        </button>
      </Container>

      <div
        id="mobile-navigation"
        className={cn(
          "border-ink/10 bg-paper border-t xl:hidden",
          !menuOpen && "hidden",
        )}
      >
        <Container>
          <nav aria-label="Mobile navigation" className="py-5">
            <ul className="grid gap-1">
              {primaryNavigation.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "focus-visible:outline-brand-orange flex min-h-12 items-center rounded-xl px-4 font-bold focus-visible:outline-3 focus-visible:outline-offset-2",
                        active && "bg-peach text-brand-orange-deep",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <InstallAppButton
              onOpen={() => setMenuOpen(false)}
              className="focus-visible:outline-brand-orange text-brand-orange-deep flex min-h-12 w-full items-center gap-3 rounded-xl px-4 font-bold focus-visible:outline-3 focus-visible:outline-offset-2"
            />
            <HeaderActions className="header-actions-mobile" onNavigate={() => setMenuOpen(false)} />
          </nav>
        </Container>
      </div>
    </header>
  );
}
