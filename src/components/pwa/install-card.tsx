"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { AppIcon } from "@/components/app/app-icons";
import { assets } from "@/lib/assets";
import { installActions, useInstall } from "@/lib/pwa/install";
import type { InstallWay } from "@/lib/pwa/install";
import { readerAccountsEnabled } from "@/lib/reader/account-config";
import { useHasSession } from "@/lib/reader/sync";
import { cn } from "@/lib/utils";

/** Just long enough for the page to appear first. */
const DELAY_MS = 1000;
/** How often to see whether the card is due again after "Not now". */
const CHECK_MS = 5_000;

const solid =
  "bg-brand-orange-deep hover:bg-ink focus-visible:outline-brand-orange inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-5 text-base font-bold text-white transition focus-visible:outline-3 focus-visible:outline-offset-2";
const quiet =
  "hover:bg-ink/5 focus-visible:outline-brand-orange inline-flex min-h-12 items-center justify-center rounded-full px-4 text-sm font-bold focus-visible:outline-3";

function ShareIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-ink inline size-5 align-text-bottom"
    >
      <path d="M12 14.5v-11M8.5 6.5 12 3l3.5 3.5M8 10H5.5v10.5h13V10H16" />
    </svg>
  );
}

function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="mt-4 grid gap-3">
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-3 text-[0.95rem]">
          <span className="bg-peach flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold">
            {index + 1}
          </span>
          <span className="pt-0.5">{item}</span>
        </li>
      ))}
    </ol>
  );
}

const steps: Record<
  "iphone" | "android" | "open-safari" | "menu",
  ReactNode[]
> = {
  menu: [
    <>
      Open <strong>anbabi.org</strong> in Chrome or Edge.
    </>,
    <>
      Open the browser’s menu, <strong>⋮</strong> or <strong>•••</strong>, and
      choose <strong>Install</strong>. On a computer, the install button may
      also be in the address bar.
    </>,
  ],
  iphone: [
    <>
      Tap <strong>Share</strong> <ShareIcon />. If you don’t see it, tap{" "}
      <strong>•••</strong> first.
    </>,
    <>
      Choose <strong>Add to Home Screen</strong>, then <strong>Add</strong>.
    </>,
  ],
  android: [
    <>
      Open your browser’s menu, <strong>⋮</strong>.
    </>,
    <>
      Choose <strong>Install</strong> or <strong>Add to Home screen</strong>.
    </>,
  ],
  "open-safari": [
    <>
      Tap <strong>•••</strong> or the compass, then{" "}
      <strong>Open in Safari</strong>.
    </>,
    <>
      In Safari, tap <strong>Share</strong> <ShareIcon />, then{" "}
      <strong>Add to Home Screen</strong>.
    </>,
  ],
};

/** Opens the same page in Chrome from inside another app's browser. */
function openInChrome() {
  const { host, pathname, search } = window.location;
  const fallback = encodeURIComponent(
    "https://play.google.com/store/apps/details?id=com.android.chrome",
  );
  window.location.href = `intent://${host}${pathname}${search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${fallback};end`;
}

function Actions({ way, asked }: { way: InstallWay; asked: boolean }) {
  // Someone who tapped an install button already wants the steps.
  const [showSteps, setShowSteps] = useState(asked);
  const later = (
    <button type="button" className={quiet} onClick={installActions.later}>
      Not now
    </button>
  );

  if (way === "prompt")
    return (
      <div className="mt-4 flex gap-1">
        <button
          type="button"
          className={solid}
          onClick={() => void installActions.start()}
        >
          <AppIcon name="install" className="size-5" />
          Install
        </button>
        {later}
      </div>
    );
  if (way === "open-chrome")
    return (
      <>
        <p className="mt-3 text-sm leading-6">
          Apps can’t be installed from here. Open Anbabi in Chrome first, then
          tap Install.
        </p>
        <div className="mt-3 flex gap-1">
          <button type="button" className={solid} onClick={openInChrome}>
            Open in Chrome
          </button>
          {later}
        </div>
      </>
    );
  return showSteps ? (
    <>
      <Steps items={steps[way]} />
      <div className="mt-4 flex gap-1">
        <button type="button" className={solid} onClick={installActions.done}>
          I’ve added it
        </button>
        {later}
      </div>
    </>
  ) : (
    <div className="mt-4 flex gap-1">
      <button
        type="button"
        className={solid}
        onClick={() => setShowSteps(true)}
      >
        <AppIcon name="install" className="size-5" />
        Get the app
      </button>
      {later}
    </div>
  );
}

/** Offers the app on the website, then an account once it is installed. */
export function InstallCard() {
  const pathname = usePathname();
  const { way, card, installed } = useInstall();
  const signedIn = useHasSession();
  const possible = Boolean(way);

  // The app, account forms and staff pages are not interrupted.
  const quietPage = /^\/(app|admin|account)(\/|$)/.test(pathname);

  useEffect(() => {
    if (!possible) return;
    const timer = window.setTimeout(installActions.offer, DELAY_MS);
    const again = window.setInterval(installActions.offer, CHECK_MS);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(again);
    };
  }, [possible]);

  if (!card || (!installed && !way)) return null;
  if (card === "offered" && quietPage) return null;

  function close() {
    if (installed) installActions.done();
    else installActions.later();
  }

  const askToJoin = installed && readerAccountsEnabled && !signedIn;

  return (
    <section
      aria-label="Get the Anbabi app"
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
      className={cn(
        "install-card border-ink/10 bg-paper text-ink fixed z-[60] rounded-3xl border p-5 shadow-[0_16px_50px_rgb(0_0_0/22%)]",
        // At the very top; on wide screens, just under the menu.
        "inset-x-3 top-[calc(0.75rem+env(safe-area-inset-top))] sm:mx-auto sm:max-w-[25rem] lg:top-32 lg:right-6 lg:left-auto lg:w-[25rem]",
      )}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={close}
        className="hover:bg-ink/5 focus-visible:outline-brand-orange absolute top-2 right-2 inline-flex size-11 items-center justify-center rounded-full focus-visible:outline-3"
      >
        <AppIcon name="close" className="size-5" />
      </button>
      <div className="flex items-center gap-4 pr-9">
        <Image
          src={assets.app.icon}
          alt=""
          width={64}
          height={64}
          className="size-16 shrink-0 rounded-[1.1rem] shadow-[0_2px_10px_rgb(0_0_0/15%)]"
        />
        <div className="min-w-0" aria-live="polite">
          <h2 className="font-display text-xl leading-tight sm:text-2xl">
            {installed ? "Anbabi is on your device" : "Get the Anbabi app"}
          </h2>
          <p className="text-ink/75 mt-0.5 text-sm leading-5">
            {askToJoin
              ? "Create your free account to start reading."
              : installed
                ? "Open it from your home screen."
                : "Track your reading and keep your streak. Free."}
          </p>
        </div>
      </div>
      {installed ? (
        <div className="mt-4 flex gap-1">
          <Link
            href={askToJoin ? "/account/signup" : "/app"}
            className={solid}
            onClick={close}
          >
            {askToJoin ? "Sign up" : "Open my reading"}
          </Link>
          {askToJoin ? (
            <Link href="/account/login" className={quiet} onClick={close}>
              Log in
            </Link>
          ) : null}
        </div>
      ) : way ? (
        <Actions key={`${way}-${card}`} way={way} asked={card === "asked"} />
      ) : null}
    </section>
  );
}
