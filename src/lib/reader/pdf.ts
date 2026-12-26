"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";

export type { PDFDocumentProxy };

/** Loads the PDF engine only when a book is opened: it is large for a phone. */
export async function openPdf(data: Blob): Promise<PDFDocumentProxy> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const files = `${window.location.origin}/pdfjs/${pdfjs.version}`;
  pdfjs.GlobalWorkerOptions.workerSrc = `${files}/pdf.worker.min.mjs`;
  return pdfjs.getDocument({
    data: await data.arrayBuffer(),
    standardFontDataUrl: `${files}/standard_fonts/`,
    wasmUrl: `${files}/wasm/`,
    iccUrl: `${files}/iccs/`,
  }).promise;
}

/** Turns the engine's errors into something a reader can act on. */
export function pdfProblem(error: unknown) {
  const name = error instanceof Error ? error.name : "";
  if (name === "PasswordException")
    return "This PDF is locked with a password. Save a copy without the password and use that.";
  if (name === "InvalidPDFException")
    return "This file is damaged or is not a real PDF.";
  return "This PDF could not be opened. Check your connection and try again.";
}
