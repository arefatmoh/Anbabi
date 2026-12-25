"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import type { ReactNode } from "react";

import {
  confirmEmailLink,
  logIn,
  requestPasswordReset,
  resendConfirmation,
  setNewPassword,
  signUp,
} from "@/app/(site)/account/actions";
import type { AccountFormState } from "@/app/(site)/account/actions";
import {
  MIN_PASSWORD_LENGTH,
  MIN_READER_AGE,
} from "@/lib/reader/account-config";

const idle: AccountFormState = { status: "idle" };
const field =
  "border-ink/20 focus-visible:outline-brand-orange-deep mt-2 min-h-12 w-full rounded-xl border bg-white px-4 py-3 text-base font-normal outline-offset-2";
const link =
  "text-brand-orange-deep inline-flex min-h-11 items-center font-semibold underline underline-offset-4";

function Card({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <div className="border-ink/12 bg-paper mx-auto w-full max-w-md rounded-3xl border px-6 py-8 shadow-xl shadow-stone-900/5 sm:px-9 sm:py-10">
      <h1 className="font-display text-4xl leading-tight">{title}</h1>
      {intro ? <p className="text-ink/70 mt-2 leading-7">{intro}</p> : null}
      {children}
    </div>
  );
}

function Notice({ state }: { state: AccountFormState }) {
  return (
    <div role="status">
      {state.message ? (
        <p className="bg-peach mt-5 rounded-xl px-4 py-3 text-sm font-semibold">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}

function Submit({
  pending,
  children,
}: {
  pending: boolean;
  children: ReactNode;
}) {
  return (
    <button
      disabled={pending}
      className="bg-brand-orange hover:bg-brand-orange-deep focus-visible:outline-brand-orange min-h-12 w-full rounded-full px-6 font-bold text-white transition focus-visible:outline-3 focus-visible:outline-offset-4 disabled:opacity-60"
    >
      {pending ? "One moment…" : children}
    </button>
  );
}

function EmailField({ value }: { value?: string }) {
  return (
    <label className="text-sm font-bold">
      Email
      <input
        name="email"
        type="email"
        required
        maxLength={254}
        autoComplete="email"
        defaultValue={value}
        className={field}
      />
    </label>
  );
}

function PasswordField({ label, fresh }: { label: string; fresh?: boolean }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="text-sm font-bold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name="password"
          type={visible ? "text" : "password"}
          required
          minLength={fresh ? MIN_PASSWORD_LENGTH : undefined}
          autoComplete={fresh ? "new-password" : "current-password"}
          aria-describedby={fresh ? `${id}-hint` : undefined}
          className={`${field} pr-20`}
        />
        <button
          type="button"
          aria-pressed={visible}
          aria-label="Show password"
          onClick={() => setVisible((current) => !current)}
          className="text-brand-orange-deep absolute right-1 bottom-0.5 min-h-11 px-3 text-sm font-bold"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {fresh ? (
        <p id={`${id}-hint`} className="text-ink/60 mt-1.5 text-sm">
          At least {MIN_PASSWORD_LENGTH} characters.
        </p>
      ) : null}
    </div>
  );
}

function Resend({ email }: { email?: string }) {
  const [state, action, pending] = useActionState(resendConfirmation, idle);
  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="email" value={email ?? ""} />
      <Submit pending={pending}>Send the email again</Submit>
      <Notice state={state} />
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, idle);
  if (state.status === "sent")
    return (
      <Card title="Check your email">
        <p className="text-ink/75 mt-3 leading-7">
          We sent a link to{" "}
          <strong className="break-words">{state.email}</strong>. Open it on
          this device to finish. If you already have an account with this email,{" "}
          <Link
            href="/account/login"
            className="font-semibold underline underline-offset-4"
          >
            log in
          </Link>{" "}
          instead.
        </p>
        <p className="text-ink/60 mt-3 text-sm">
          Nothing after a few minutes? Look in your spam folder.
        </p>
        <Resend email={state.email} />
      </Card>
    );
  return (
    <Card
      title="Create your account"
      intro="Free. Your reading progress follows you to any device."
    >
      <Notice state={state} />
      <form action={action} className="mt-6 grid gap-5">
        <label className="text-sm font-bold">
          Your name
          <input
            name="name"
            required
            minLength={2}
            maxLength={40}
            autoComplete="name"
            defaultValue={state.name}
            className={field}
          />
        </label>
        <EmailField value={state.email} />
        <PasswordField label="Password" fresh />
        <label className="flex items-start gap-3 text-sm leading-6">
          <input
            name="agree"
            type="checkbox"
            required
            className="accent-brand-orange mt-0.5 size-5 shrink-0"
          />
          <span>
            I am {MIN_READER_AGE} or older and I have read the{" "}
            <Link
              href="/privacy"
              target="_blank"
              className="font-semibold underline underline-offset-4"
            >
              privacy page
            </Link>
            .
          </span>
        </label>
        <Submit pending={pending}>Create account</Submit>
      </form>
      <p className="mt-4 text-center text-sm">
        Already have an account?{" "}
        <Link href="/account/login" className={link}>
          Log in
        </Link>
      </p>
    </Card>
  );
}

export function LogInForm() {
  const [state, action, pending] = useActionState(logIn, idle);
  if (state.status === "unconfirmed")
    return (
      <Card title="Confirm your email first">
        <p className="text-ink/75 mt-3 leading-7">
          Open the link we sent to{" "}
          <strong className="break-words">{state.email}</strong>, then log in.
        </p>
        <Resend email={state.email} />
      </Card>
    );
  return (
    <Card title="Welcome back" intro="Log in to continue your reading.">
      <Notice state={state} />
      <form action={action} className="mt-6 grid gap-5">
        <EmailField value={state.email} />
        <PasswordField label="Password" />
        <Submit pending={pending}>Log in</Submit>
      </form>
      <div className="mt-3 text-center text-sm">
        <Link href="/account/forgot" className={link}>
          Forgot your password?
        </Link>
        <p>
          New to Anbabi?{" "}
          <Link href="/account/signup" className={link}>
            Create a free account
          </Link>
        </p>
      </div>
    </Card>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, idle);
  if (state.status === "sent")
    return (
      <Card title="Check your email">
        <p className="text-ink/75 mt-3 leading-7">
          If <strong className="break-words">{state.email}</strong> has an
          account, a link to choose a new password is on its way. Open it on
          this device.
        </p>
      </Card>
    );
  return (
    <Card
      title="New password"
      intro="We’ll email you a link to choose a new one."
    >
      <Notice state={state} />
      <form action={action} className="mt-6 grid gap-5">
        <EmailField value={state.email} />
        <Submit pending={pending}>Send the link</Submit>
      </form>
      <p className="mt-3 text-center text-sm">
        <Link href="/account/login" className={link}>
          Back to log in
        </Link>
      </p>
    </Card>
  );
}

export function ConfirmForm({
  code,
  tokenHash,
  type,
}: {
  code?: string;
  tokenHash?: string;
  type?: string;
}) {
  const [state, action, pending] = useActionState(confirmEmailLink, idle);
  if ((!code && !tokenHash) || state.status === "unconfirmed")
    return (
      <Card title="Try logging in">
        <p className="text-ink/75 mt-3 leading-7">
          This link was already used, has expired, or was opened on a different
          device. If you were confirming your email, it may be done already, so
          try logging in. If you wanted a new password, ask for another link.
        </p>
        <div className="mt-4 flex flex-wrap gap-x-6">
          <Link href="/account/login" className={link}>
            Log in
          </Link>
          <Link href="/account/forgot" className={link}>
            Get a new password link
          </Link>
        </div>
      </Card>
    );
  return (
    <Card
      title="Almost there"
      intro="Tap the button to continue to your account."
    >
      <Notice state={state} />
      <form action={action} className="mt-6">
        <input type="hidden" name="code" value={code ?? ""} />
        <input type="hidden" name="token_hash" value={tokenHash ?? ""} />
        <input type="hidden" name="type" value={type ?? ""} />
        <Submit pending={pending}>Continue</Submit>
      </form>
    </Card>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(setNewPassword, idle);
  return (
    <Card
      title="Choose a new password"
      intro="You’ll be logged out everywhere else."
    >
      <Notice state={state} />
      <form action={action} className="mt-6 grid gap-5">
        <PasswordField label="New password" fresh />
        <Submit pending={pending}>Save password</Submit>
      </form>
      <p className="mt-3 text-center text-sm">
        <Link href="/account/forgot" className={link}>
          Ask for a new link
        </Link>
      </p>
    </Card>
  );
}
