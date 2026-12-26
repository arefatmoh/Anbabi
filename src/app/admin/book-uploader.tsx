"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

import type { BookFile } from "@/lib/reader/book-file";
import { openPdf, pdfProblem } from "@/lib/reader/pdf";
import { formatBytes } from "@/lib/reader/uploads";
import {
  finishBookUpload,
  removeBook,
  saveFirstPage,
  startBookUpload,
} from "./book-actions";

const MAX_BYTES = 50 * 1024 * 1024;
const input =
  "border-ink/20 bg-white min-h-12 rounded-xl border px-4 py-2 text-base font-normal";
const primary =
  "bg-brand-orange hover:bg-brand-orange-deep min-h-12 rounded-full px-6 text-sm font-bold text-white disabled:opacity-45";
const outline =
  "border-ink/20 hover:border-ink bg-white min-h-12 rounded-full border px-5 text-sm font-bold disabled:opacity-45";

function sendFile(
  url: string,
  file: File,
  onProgress: (share: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    // fetch() can't report upload progress.
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("Content-Type", "application/pdf");
    request.setRequestHeader("Cache-Control", "max-age=3600");
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    request.onload = () =>
      request.status < 300
        ? resolve()
        : reject(new Error(`upload ${request.status}`));
    request.onerror = () => reject(new Error("upload"));
    request.send(file);
  });
}

export function BookUploader({
  slug,
  bookPages,
  file,
}: {
  slug: string;
  bookPages?: number;
  file: BookFile | null;
}) {
  const router = useRouter();
  const [chosen, setChosen] = useState<{ file: File; pages: number } | null>(
    null,
  );
  const [firstPage, setFirstPage] = useState(String(file?.first_page ?? 1));
  const [allowed, setAllowed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [share, setShare] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const pages = chosen?.pages ?? file?.pdf_pages ?? 0;
  const first = Number(firstPage);
  const firstValid = Number.isInteger(first) && first >= 1 && first <= pages;

  async function choose(next: File | undefined) {
    setMessage(null);
    setChosen(null);
    setAllowed(false);
    if (!next) return;
    if (next.size > MAX_BYTES) {
      setMessage(
        `This PDF is ${formatBytes(next.size)}. The limit is 50 MB, so save a smaller copy first.`,
      );
      return;
    }
    setBusy("Checking the PDF…");
    try {
      const pdf = await openPdf(next);
      setChosen({ file: next, pages: pdf.numPages });
      setFirstPage("1");
      void pdf.loadingTask.destroy();
    } catch (error) {
      setMessage(pdfProblem(error));
    }
    setBusy(null);
  }

  async function upload(event: FormEvent) {
    event.preventDefault();
    if (!chosen || !allowed || !firstValid) return;
    setMessage(null);
    setBusy("Uploading…");
    setShare(0);
    try {
      const start = await startBookUpload(slug, chosen.file.size);
      if (!start.ok) {
        setMessage(start.message);
        return;
      }
      await sendFile(start.url, chosen.file, setShare);
      const done = await finishBookUpload({
        slug,
        path: start.path,
        fileName: chosen.file.name,
        size: chosen.file.size,
        pdfPages: chosen.pages,
        firstPage: first,
        allowed,
      });
      if (!done.ok) {
        setMessage(done.message);
        return;
      }
      router.refresh();
    } catch {
      setMessage("The upload stopped. Check your connection and try again.");
    } finally {
      setBusy(null);
      setShare(null);
    }
  }

  async function act(label: string, run: () => ReturnType<typeof removeBook>) {
    setMessage(null);
    setBusy(label);
    try {
      const result = await run();
      setMessage(result.ok ? "Saved." : result.message);
      if (result.ok) router.refresh();
    } catch {
      setMessage("That didn’t work. Check your connection and try again.");
    }
    setBusy(null);
    setConfirmRemove(false);
  }

  const firstPageField = (
    <label className="grid gap-1.5 text-sm font-bold">
      Which page of the PDF is page 1 of the book?
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={pages}
        value={firstPage}
        onChange={(event) => setFirstPage(event.target.value)}
        className={`${input} w-32`}
      />
      <span className="text-ink/70 font-normal">
        If a cover and contents come first, page 1 may be page 7 of the PDF.
      </span>
    </label>
  );

  return (
    <div className="mt-5 grid gap-5">
      {file ? (
        <div className="border-ink/10 grid gap-4 rounded-xl border bg-white p-4 sm:p-5">
          <div>
            <p className="font-bold">Readers can open this book</p>
            <p className="text-ink/70 mt-1 text-sm break-words">
              {file.file_name} · {file.pdf_pages} PDF pages ·{" "}
              {formatBytes(file.size_bytes)}
            </p>
          </div>
          {!chosen ? (
            <>
              {firstPageField}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={primary}
                  disabled={
                    Boolean(busy) || !firstValid || first === file.first_page
                  }
                  onClick={() =>
                    act("Saving…", () => saveFirstPage(slug, first))
                  }
                >
                  Save page 1
                </button>
                <button
                  type="button"
                  className={outline}
                  disabled={Boolean(busy)}
                  onClick={() =>
                    confirmRemove
                      ? act("Removing…", () => removeBook(slug))
                      : setConfirmRemove(true)
                  }
                >
                  {confirmRemove ? "Yes, remove the book" : "Remove book"}
                </button>
              </div>
            </>
          ) : null}
        </div>
      ) : (
        <p>Readers see the cycle, but there is no book to open yet.</p>
      )}

      <form onSubmit={upload} className="grid gap-5">
        <div className="grid gap-2">
          <label htmlFor="book-pdf" className="text-sm font-bold">
            {file ? "Replace it with another PDF" : "Choose the book’s PDF"}
          </label>
          <input
            id="book-pdf"
            type="file"
            accept="application/pdf,.pdf"
            disabled={Boolean(busy)}
            onChange={(event) => void choose(event.target.files?.[0])}
            className="file:bg-ink file:text-cream text-sm file:mr-3 file:min-h-12 file:rounded-full file:border-0 file:px-5 file:font-bold"
          />
          <p className="text-ink/70 text-sm">
            PDF only, up to 50 MB. In Word, choose Save as, then PDF.
          </p>
        </div>

        {chosen ? (
          <>
            <p className="text-sm">
              This PDF has {chosen.pages} pages
              {bookPages ? `. The cycle says the book has ${bookPages}` : ""}.
            </p>
            {firstPageField}
            <label className="bg-peach/60 flex items-start gap-3 rounded-xl p-4 text-sm font-bold">
              <input
                type="checkbox"
                checked={allowed}
                onChange={(event) => setAllowed(event.target.checked)}
                className="accent-brand-orange mt-0.5 size-5 shrink-0"
              />
              The author or publisher allows Anbabi to share this file with its
              readers.
            </label>
            <div>
              <button
                className={primary}
                disabled={Boolean(busy) || !allowed || !firstValid}
              >
                Upload book
              </button>
            </div>
          </>
        ) : null}
      </form>

      {share !== null ? (
        <progress
          aria-label="Upload progress"
          value={share}
          max={1}
          className="accent-brand-orange h-3 w-full"
        />
      ) : null}
      <p role="status" className="min-h-6 text-sm font-bold">
        {busy
          ? share !== null
            ? share < 1
              ? `Uploading ${Math.floor(share * 100)}%. Keep this page open.`
              : "Almost done…"
            : busy
          : message}
      </p>
    </div>
  );
}
