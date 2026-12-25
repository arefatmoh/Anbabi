"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useActionState,
  useId,
  useRef,
  useState,
} from "react";

import { deleteAccount, logOut } from "@/app/(site)/account/actions";
import type { AccountFormState } from "@/app/(site)/account/actions";
import { PanelTitle } from "@/components/app/app-ui";
import {
  forgetReader,
  syncNow,
  useHasSession,
  useSyncState,
} from "@/lib/reader/sync";

const outline =
  "border-ink/20 hover:border-ink inline-flex min-h-11 items-center rounded-full border bg-white px-5 text-sm font-bold";
const solid =
  "bg-brand-orange hover:bg-brand-orange-deep inline-flex min-h-11 items-center rounded-full px-5 text-sm font-bold text-white";

const statusText = {
  idle: "Checking your account…",
  saving: "Saving to your account…",
  saved: "Saved to your account.",
  waiting:
    "Kept on this device for now. It will save to your account when the connection is back.",
  expired: "You’ve been logged out. Log in again to keep saving.",
} as const;

function DeleteAccount({ onClose }: { onClose: () => void }) {
  const id = useId();
  const router = useRouter();
  const [state, action, pending] = useActionState(
    async (previous: AccountFormState, data: FormData) => {
      const result = await deleteAccount(previous, data);
      // Done here, not in an effect: this form disappears once the reader is logged out.
      if (result.status === "done") {
        forgetReader();
        router.push("/");
      }
      return result;
    },
    { status: "idle" },
  );

  return (
    <form
      action={action}
      className="border-danger/30 grid gap-3 rounded-2xl border p-4"
    >
      <p className="text-sm leading-6">
        <strong>Delete your account for good?</strong> Your email, name,
        progress, and points are erased. This cannot be undone.
      </p>
      <label htmlFor={id} className="text-sm font-bold">
        Your password
      </label>
      <input
        id={id}
        name="password"
        type="password"
        required
        autoComplete="current-password"
        className="border-ink/20 h-12 rounded-xl border bg-white px-4"
      />
      <p
        role="status"
        className="text-danger text-sm font-semibold empty:hidden"
      >
        {state.message}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          disabled={pending}
          className="bg-danger inline-flex min-h-11 items-center rounded-full px-5 text-sm font-bold text-white disabled:opacity-60"
        >
          {pending ? "Deleting…" : "Delete my account"}
        </button>
        <button type="button" onClick={onClose} className={outline}>
          Keep it
        </button>
      </div>
    </form>
  );
}

export function AccountSection() {
  const router = useRouter();
  const signedIn = useHasSession();
  const { status, account } = useSyncState();
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const [leaving, setLeaving] = useState(false);
  const busy = useRef(false);

  if (!signedIn)
    return (
      <section className="app-card grid gap-3 p-5 sm:p-6">
        <PanelTitle title="Your account" />
        <p className="text-ink/70 text-sm leading-6">
          {status === "expired"
            ? statusText.expired
            : "Your progress is only on this device. With a free account it is safe if you change or lose your phone."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/account/signup" className={solid}>
            Create an account
          </Link>
          <Link href="/account/login" className={outline}>
            Log in
          </Link>
        </div>
      </section>
    );

  function leave() {
    if (busy.current) return;
    busy.current = true;
    setLeaving(true);
    setMessage("");
    startTransition(async () => {
      try {
        const saved = await syncNow({ refresh: false });
        if (
          !saved &&
          !window.confirm(
            "Your latest reading hasn’t been saved to your account. Log out and lose it?",
          )
        )
          return;
        await logOut();
        forgetReader();
        router.push("/");
      } catch {
        setMessage("Couldn’t log out. Check your connection and try again.");
      } finally {
        busy.current = false;
        setLeaving(false);
      }
    });
  }

  return (
    <section className="app-card grid gap-3 p-5 sm:p-6">
      <PanelTitle title="Your account" />
      <div>
        {account ? (
          <p className="font-semibold break-words">{account.email}</p>
        ) : null}
        <p role="status" className="text-ink/70 text-sm leading-6">
          {statusText[status]}
        </p>
      </div>
      <p
        role="alert"
        className="text-danger text-sm font-semibold empty:hidden"
      >
        {message}
      </p>
      {deleting ? (
        <DeleteAccount onClose={() => setDeleting(false)} />
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={leave}
            disabled={leaving}
            className={outline}
          >
            {leaving ? "Logging out…" : "Log out"}
          </button>
          <Link href="/account/forgot" className={outline}>
            Change password
          </Link>
          <button
            type="button"
            onClick={() => setDeleting(true)}
            className="text-danger inline-flex min-h-11 items-center px-3 text-sm font-bold hover:underline"
          >
            Delete account
          </button>
        </div>
      )}
    </section>
  );
}
