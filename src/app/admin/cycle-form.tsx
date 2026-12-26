"use client";

import Image from "next/image";
import { startTransition, useActionState, useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";

import { shrinkPicture } from "@/lib/reader/photo";
import { saveCycle } from "./cycle-actions";
import { bookLanguages } from "./cycle-fields";
import type { CycleFields } from "./cycle-fields";

const input =
  "border-ink/20 bg-white min-h-12 w-full rounded-xl border px-4 py-2.5 text-base font-normal";
const primary =
  "bg-brand-orange hover:bg-brand-orange-deep min-h-12 rounded-full px-6 text-sm font-bold text-white disabled:opacity-45";
const outline =
  "border-ink/20 hover:border-ink bg-white min-h-12 rounded-full border px-5 text-sm font-bold disabled:opacity-45";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid content-start gap-1.5 text-sm font-bold">
      {label}
      {children}
      {hint ? (
        <span className="text-ink/65 leading-5 font-normal">{hint}</span>
      ) : null}
    </label>
  );
}

/** Shows the picture in use, and the new one as soon as it is chosen. */
function Picture({
  name,
  label,
  current,
  shape,
}: {
  name: string;
  label: string;
  current: string;
  shape: string;
}) {
  const [chosen, setChosen] = useState("");
  useEffect(() => () => URL.revokeObjectURL(chosen), [chosen]);
  const shown = chosen || current;
  return (
    <div className="flex items-center gap-4">
      <span
        className={`border-ink/10 bg-cream relative block shrink-0 overflow-hidden rounded-lg border ${shape}`}
      >
        {shown ? (
          <Image src={shown} alt="" fill unoptimized className="object-cover" />
        ) : null}
      </span>
      <Field label={label}>
        <input
          name={name}
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.target.files?.[0];
            setChosen(file ? URL.createObjectURL(file) : "");
          }}
          className="file:bg-ink file:text-cream w-full text-sm font-normal file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:px-4 file:font-bold"
        />
        <input type="hidden" name={`${name}_url`} value={current} />
      </Field>
    </div>
  );
}

export function CycleForm({
  fields,
  mode,
  currentTitle,
}: {
  fields: CycleFields;
  /** `current` is on the website now; publishing any other replaces it. */
  mode: "current" | "new" | "draft" | "past";
  currentTitle: string;
}) {
  const [state, save, saving] = useActionState(saveCycle, { message: "" });
  const [problem, setProblem] = useState("");
  const [preparing, setPreparing] = useState(false);
  const [slug, setSlug] = useState(fields.slug);
  const [ownSlug, setOwnSlug] = useState(false);
  const busy = saving || preparing;

  // Sent by hand, because React empties a form after its action, even on a problem.
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    const data = new FormData(event.currentTarget, button);
    if (
      mode !== "current" &&
      data.get("intent") === "publish" &&
      !window.confirm(
        `Start this cycle on the website now? “${currentTitle}” will move to past cycles.`,
      )
    )
      return;
    setProblem("");
    setPreparing(true);
    try {
      for (const name of ["cover", "author_photo"]) {
        const file = data.get(name);
        if (file instanceof File && file.size > 0)
          data.set(name, await shrinkPicture(file), `${name}.jpg`);
      }
    } catch {
      setProblem("That picture couldn’t be opened. Try a JPG or PNG photo.");
      return;
    } finally {
      setPreparing(false);
    }
    startTransition(() => save(data));
  }

  return (
    <form
      onSubmit={submit}
      className="border-ink/10 bg-paper grid max-w-3xl gap-6 rounded-2xl border p-5 sm:p-7"
    >
      <input type="hidden" name="is_new" value={mode === "new" ? "yes" : ""} />

      <Picture
        name="cover"
        label="Book cover"
        current={fields.cover}
        shape="aspect-[2/3] w-20"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Book title">
          <input
            name="title"
            required
            maxLength={160}
            defaultValue={fields.title}
            onChange={(event) => {
              if (mode === "new" && !ownSlug)
                setSlug(
                  event.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "")
                    .slice(0, 80),
                );
            }}
            className={input}
          />
        </Field>
        <Field label="Author">
          <input
            name="author"
            required
            maxLength={180}
            defaultValue={fields.author}
            className={input}
          />
        </Field>
      </div>

      {mode === "new" ? (
        <Field
          label="Link name, in English letters"
          hint={`The page will be anbabi.org/cycles/${slug || "book-name"}. It can’t be changed later.`}
        >
          <input
            name="slug"
            required
            maxLength={120}
            value={slug}
            onChange={(event) => {
              setOwnSlug(true);
              setSlug(
                event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
              );
            }}
            placeholder="book-name"
            autoCapitalize="none"
            spellCheck={false}
            className={input}
          />
        </Field>
      ) : (
        <input type="hidden" name="slug" value={fields.slug} />
      )}

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Pages in the book">
          <input
            name="page_count"
            type="number"
            inputMode="numeric"
            required
            min={1}
            max={5000}
            defaultValue={fields.pageCount}
            className={input}
          />
        </Field>
        <Field label="First reading day">
          <input
            name="start_date"
            type="date"
            required
            defaultValue={fields.startDate}
            className={input}
          />
        </Field>
        <Field label="Last reading day">
          <input
            name="end_date"
            type="date"
            required
            defaultValue={fields.endDate}
            className={input}
          />
        </Field>
      </div>

      <Field label="Introduction">
        <textarea
          name="description"
          required
          maxLength={4000}
          rows={4}
          defaultValue={fields.description}
          className={input}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Genre" hint="Shown as “Reading in Politics”. Optional.">
          <input
            name="genre"
            maxLength={60}
            defaultValue={fields.genre}
            className={input}
          />
        </Field>
        <Field label="Language">
          <select
            name="language"
            defaultValue={fields.language}
            className={input}
          >
            {bookLanguages.map((language) => (
              <option key={language}>{language}</option>
            ))}
          </select>
        </Field>
      </div>

      <details className="border-ink/10 rounded-xl border bg-white">
        <summary className="min-h-12 cursor-pointer px-4 py-3 font-bold">
          More, if you want: author, chapters, questions
        </summary>
        <div className="grid gap-5 px-4 pt-2 pb-5">
          <Picture
            name="author_photo"
            label="Photo of the author"
            current={fields.authorPhoto}
            shape="aspect-[3/4] w-20"
          />
          <Field label="About the author" hint="One paragraph per line.">
            <textarea
              name="author_bio"
              maxLength={6000}
              rows={5}
              defaultValue={fields.authorBio}
              className={input}
            />
          </Field>
          <Field
            label="Chapters"
            hint="One per line, like “Chapter 1: The beginning”."
          >
            <textarea
              name="chapters"
              maxLength={8000}
              rows={6}
              defaultValue={fields.chapters}
              className={input}
            />
          </Field>
          <Field label="Why this book?">
            <textarea
              name="why_selected"
              maxLength={4000}
              rows={3}
              defaultValue={fields.whySelected}
              className={input}
            />
          </Field>
          <Field label="Questions to discuss" hint="One per line.">
            <textarea
              name="prompts"
              maxLength={6000}
              rows={4}
              defaultValue={fields.prompts}
              className={input}
            />
          </Field>
        </div>
      </details>

      <p role="alert" className="text-danger font-bold empty:hidden">
        {busy ? "" : problem || state.message}
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          name="intent"
          value="publish"
          disabled={busy}
          className={primary}
        >
          {busy
            ? "Saving…"
            : mode === "current"
              ? "Save to the website"
              : mode === "past"
                ? "Make this the current cycle again"
                : "Start this cycle now"}
        </button>
        {mode === "new" || mode === "draft" ? (
          <button
            name="intent"
            value="draft"
            disabled={busy}
            className={outline}
          >
            Save for later
          </button>
        ) : null}
      </div>
    </form>
  );
}
