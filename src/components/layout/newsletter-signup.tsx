"use client";

import { useId, useState } from "react";
import type { FormEvent } from "react";

import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const interests = ["New reading cycles", "Blog posts", "Programs", "Shop news"] as const;

/**
 * Minimal newsletter form for the footer's closing block: topic chips, an
 * underlined email field and a text-style submit. There is no mailing-list
 * service yet, so "subscribe" opens the visitor's email app with a ready-made
 * request (including the chosen topics) to the Anbabi inbox. Swap the submit
 * handler for a real list once one exists.
 */
export function NewsletterSignup({ className }: { className?: string }) {
  const inputId = useId();
  const noteId = useId();
  const [selected, setSelected] = useState<readonly string[]>(["New reading cycles"]);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function toggle(interest: string) {
    setSelected((current) =>
      current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest],
    );
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      setSent(false);
      return;
    }
    setError(null);
    const topics = selected.length > 0 ? selected.join(", ") : "Everything";
    const subject = encodeURIComponent("Newsletter subscription");
    const body = encodeURIComponent(
      `Please add ${email} to the Anbabi newsletter.\nTopics: ${topics}`,
    );
    window.location.href = `mailto:${siteConfig.contactEmail}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label="Newsletter signup"
      className={cn("w-full", className)}
    >
      <fieldset>
        <legend className="text-ink/60 text-sm">Send me</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {interests.map((interest) => {
            const active = selected.includes(interest);
            return (
              <button
                key={interest}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(interest)}
                className={cn(
                  "focus-visible:outline-brand-orange min-h-9 rounded-full px-3.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2",
                  active ? "bg-ink text-white" : "bg-ink/[0.06] text-ink hover:bg-ink/10",
                )}
              >
                {interest}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label htmlFor={inputId} className="text-ink/60 mt-8 block text-sm">
        Email
      </label>
      <input
        id={inputId}
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={noteId}
        onChange={() => error && setError(null)}
        className="border-ink/20 focus:border-ink w-full border-b bg-transparent py-2.5 text-base outline-none transition-colors"
      />

      <div className="mt-3 flex items-start justify-between gap-4">
        <p id={noteId} role={error ? "alert" : "status"} className="text-ink/65 min-h-5 text-xs leading-5">
          {error ? (
            <span className="text-danger font-semibold">{error}</span>
          ) : sent ? (
            "Your email app should open. Send the message to finish subscribing."
          ) : null}
        </p>
        <button
          type="submit"
          className="font-display text-brand-orange-deep hover:text-ink focus-visible:outline-brand-orange shrink-0 rounded text-2xl font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          subscribe
        </button>
      </div>
    </form>
  );
}
