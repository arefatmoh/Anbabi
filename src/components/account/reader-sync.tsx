"use client";

import { useEffect } from "react";

import { startSync } from "@/lib/reader/sync";

/** Saves reading progress to the reader's account while the reading space is open. */
export function ReaderSync() {
  useEffect(() => startSync(), []);
  return null;
}
