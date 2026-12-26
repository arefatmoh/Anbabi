"use client";

import { useId, useState } from "react";
import type { FormEvent } from "react";

import { AppIcon } from "@/components/app/app-icons";
import { readerActions } from "@/lib/reader/store";
import type { BookCopy } from "@/lib/reader/store";
import { cn } from "@/lib/utils";

export const bookCopies = [
  { id: "soft", label: "Soft copy", hint: "On my phone or computer" },
  { id: "hard", label: "Hard copy", hint: "My printed book" },
] as const;

const promises = [
  "I promise to read this book seriously.",
  "I will only count pages I have really read.",
];

/** Asked once per book, before any page counts: which copy, and a promise. */
export function ReadingPledge({
  slug,
  onDone,
}: {
  slug: string;
  onDone?: (copy: BookCopy) => void;
}) {
  const name = useId();
  const [copy, setCopy] = useState<BookCopy | null>(null);
  const [agreed, setAgreed] = useState(promises.map(() => false));
  const ready = copy !== null && agreed.every(Boolean);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!copy || !ready) return;
    readerActions.pledge(slug, copy);
    onDone?.(copy);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 text-left">
      <fieldset>
        <legend className="text-sm font-semibold">
          Which copy do you have?
        </legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {bookCopies.map((item) => (
            <label
              key={item.id}
              className={cn(
                "border-ink/20 has-focus-visible:outline-brand-orange grid cursor-pointer content-start gap-0.5 rounded-2xl border bg-white p-3 has-focus-visible:outline-3",
                copy === item.id &&
                  "border-brand-orange ring-brand-orange bg-peach/40 ring-1",
              )}
            >
              <input
                type="radio"
                name={name}
                value={item.id}
                checked={copy === item.id}
                onChange={() => setCopy(item.id)}
                className="sr-only"
              />
              <AppIcon
                name={item.id === "soft" ? "article" : "book"}
                className="text-brand-orange-deep mb-1 size-6"
              />
              <span className="font-bold">{item.label}</span>
              <span className="text-ink/70 text-sm leading-5">{item.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid gap-1">
        <legend className="text-sm font-semibold">My promise</legend>
        {promises.map((text, index) => (
          <label
            key={text}
            className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.95rem] leading-6"
          >
            <input
              type="checkbox"
              checked={agreed[index]}
              onChange={(event) =>
                setAgreed(
                  agreed.map((value, at) =>
                    at === index ? event.target.checked : value,
                  ),
                )
              }
              className="accent-brand-orange-deep size-5 shrink-0"
            />
            {text}
          </label>
        ))}
      </fieldset>

      <button
        type="submit"
        disabled={!ready}
        className="bg-brand-orange-deep hover:bg-ink focus-visible:outline-brand-orange inline-flex min-h-12 items-center justify-center rounded-full px-6 text-sm font-bold text-white transition focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-45"
      >
        {onDone && copy !== "hard" ? "Open the book" : "Start reading"}
      </button>
    </form>
  );
}
