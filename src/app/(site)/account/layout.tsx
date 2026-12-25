import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { readerAccountsEnabled } from "@/lib/reader/account-config";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  // Links from emails carry one-time codes: never pass them to other sites.
  referrer: "same-origin",
};

export default function AccountLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (!readerAccountsEnabled) notFound();
  return children;
}
