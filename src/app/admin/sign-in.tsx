import Image from "next/image";
import Link from "next/link";
import { assets } from "@/lib/assets";
import { signIn } from "./actions";

const field =
  "border-ink/20 focus-visible:outline-brand-orange-deep mt-2 min-h-12 w-full rounded-xl border bg-white px-4 py-3 text-base font-normal outline-offset-2";

export function AdminSignIn({ notice }: { notice: string | null }) {
  return (
    <main
      id="main-content"
      className="bg-cream grid min-h-svh place-items-center px-5 py-8 sm:px-8 sm:py-12"
    >
      <div className="border-ink/15 bg-paper grid w-full max-w-5xl overflow-hidden rounded-3xl border shadow-xl shadow-stone-900/5 md:grid-cols-[1fr_1.1fr]">
        <div className="bg-peach flex flex-col justify-between gap-5 px-6 py-6 sm:px-10 md:gap-10 md:p-10">
          <Link
            href="/"
            className="hover:text-brand-orange-deep inline-flex min-h-11 w-fit items-center gap-2 text-sm font-bold underline-offset-4 hover:underline"
          >
            <span aria-hidden="true">←</span> Back to Anbabi
          </Link>
          <div>
            <h1 className="font-display text-4xl leading-[0.95] sm:text-5xl lg:text-6xl">
              Anbabi Editorial
            </h1>
            <p className="text-ink/75 mt-4 max-w-xs leading-relaxed">
              Manage books, blog posts, and programs for the Anbabi community.
            </p>
          </div>
          <Image
            src={assets.illustrations.writingReflection}
            alt=""
            width={480}
            height={360}
            className="mx-auto hidden h-56 w-full max-w-xs object-contain md:block"
          />
        </div>
        <section
          aria-labelledby="sign-in-heading"
          className="flex flex-col justify-center px-6 py-8 sm:px-10 md:p-12"
        >
          <h2
            id="sign-in-heading"
            className="font-display text-3xl sm:text-4xl"
          >
            Staff sign-in
          </h2>
          <p className="text-ink/70 mt-2">
            Use your staff account to open the content dashboard.
          </p>
          {notice && (
            <p role="status" className="bg-peach mt-5 rounded-xl px-4 py-3">
              {notice}
            </p>
          )}
          <form action={signIn} className="mt-7 grid gap-5">
            <label className="text-sm font-bold">
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="username"
                className={field}
              />
            </label>
            <label className="text-sm font-bold">
              Password
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className={field}
              />
            </label>
            <button className="bg-brand-orange hover:bg-peach border-ink min-h-12 rounded-xl border px-5 py-3 font-bold transition-colors">
              Sign in
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
