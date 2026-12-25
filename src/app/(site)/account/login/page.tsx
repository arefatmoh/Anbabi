import type { Metadata } from "next";

import { LogInForm } from "@/components/account/account-form";

export const metadata: Metadata = { title: "Log in" };

export default function Page() {
  return (
    <div className="bg-cream px-4 py-10 sm:py-16">
      <LogInForm />
    </div>
  );
}
