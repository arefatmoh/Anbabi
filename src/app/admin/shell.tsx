import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { assets } from "@/lib/assets";
import { signOut } from "./actions";
import { sections, type SectionKey } from "./ui";

const groups: { label: string; keys: SectionKey[] }[] = [
  { label: "Content", keys: ["cycle", "books", "blog", "programs"] },
  { label: "Not set up yet", keys: ["shop", "learn"] },
];
const quietLink =
  "flex min-h-11 items-center rounded-lg px-3 text-left text-sm font-bold text-white/80 hover:bg-white/10 hover:text-white";

export function AdminShell({
  section,
  signedIn,
  children,
}: {
  section: SectionKey;
  signedIn: boolean;
  children: ReactNode;
}) {
  return (
    <div className="bg-cream min-h-svh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <header className="bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:overflow-y-auto lg:p-4">
        <div className="flex items-center justify-between gap-3 px-4 pt-3 lg:px-3 lg:pt-2 lg:pb-6">
          <Link
            href="/admin"
            className="flex min-h-11 items-center gap-3 rounded-lg"
          >
            <Image
              src={assets.brand.markInverse}
              alt=""
              width={34}
              height={34}
              className="size-8 object-contain"
            />
            <span className="font-display text-xl">Anbabi Editorial</span>
          </Link>
          {signedIn && (
            <form action={signOut} className="lg:hidden">
              <button className={quietLink}>Sign out</button>
            </form>
          )}
        </div>
        {signedIn && (
          <nav
            aria-label="Content sections"
            className="flex gap-1 overflow-x-auto px-3 py-2 lg:block lg:overflow-visible lg:p-0"
          >
            {groups.map((group) => (
              <div key={group.label} className="contents lg:mb-6 lg:block">
                <p className="mb-1 hidden px-3 text-xs text-white/60 lg:block">
                  {group.label}
                </p>
                {group.keys.map((key) => (
                  <Link
                    key={key}
                    href={`/admin?section=${key}`}
                    aria-current={section === key ? "page" : undefined}
                    className="aria-[current=page]:bg-peach aria-[current=page]:text-ink flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm font-bold whitespace-nowrap hover:bg-white/10"
                  >
                    {sections[key].label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
        )}
        <div className="mt-auto hidden border-t border-white/15 pt-3 lg:block">
          <Link href="/" className={quietLink}>
            Go to website
          </Link>
          {signedIn && (
            <form action={signOut}>
              <button className={`${quietLink} w-full`}>Sign out</button>
            </form>
          )}
        </div>
      </header>
      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl min-w-0 px-4 py-6 sm:px-8 lg:py-10"
      >
        {children}
      </main>
    </div>
  );
}
