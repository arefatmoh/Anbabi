import type { Metadata } from "next";

import { NewPasswordForm } from "@/components/account/account-form";

export const metadata: Metadata = { title: "Choose a new password" };

export default function Page() {
  return (
    <div className="bg-cream px-4 py-10 sm:py-16">
      <NewPasswordForm />
    </div>
  );
}
