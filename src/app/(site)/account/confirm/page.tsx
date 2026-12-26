import type { Metadata } from "next";

import { ConfirmForm } from "@/components/account/account-form";

export const metadata: Metadata = { title: "Confirm" };

function one(value: string | string[] | undefined) {
  return typeof value === "string" ? value.slice(0, 500) : undefined;
}

export default async function Page({
  searchParams,
}: PageProps<"/account/confirm">) {
  const query = await searchParams;
  return (
    <div className="bg-cream px-4 py-10 sm:py-16">
      <ConfirmForm
        code={one(query.code)}
        tokenHash={one(query.token_hash)}
        type={one(query.type)}
      />
    </div>
  );
}
