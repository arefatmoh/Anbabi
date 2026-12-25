import type { Metadata } from "next";

import { SignUpForm } from "@/components/account/account-form";

export const metadata: Metadata = { title: "Create your account" };

export default function Page() {
  return (
    <div className="bg-cream px-4 py-10 sm:py-16">
      <SignUpForm />
    </div>
  );
}
