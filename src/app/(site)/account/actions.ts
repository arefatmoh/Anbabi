"use server";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  MIN_PASSWORD_LENGTH,
  readerAccountsEnabled,
} from "@/lib/reader/account-config";
import {
  AuthError,
  authRequest,
  clearSession,
  readerToken,
  saveSession,
  serviceFetch,
  tokenReader,
} from "@/lib/reader/session";
import type { AuthSession } from "@/lib/reader/session";
import { siteConfig } from "@/lib/site";

export type AccountFormState = {
  status: "idle" | "error" | "sent" | "unconfirmed" | "done";
  message?: string;
  name?: string;
  email?: string;
};

const VERIFIER_COOKIE = "anbabi-reader-verifier";
const RECOVERY_COOKIE = "anbabi-reader-recovery";
const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/account",
} as const;

const redirectTo = `redirect_to=${encodeURIComponent(`${siteConfig.siteUrl}/account/confirm`)}`;

function value(data: FormData, name: string) {
  return String(data.get(name) ?? "").trim();
}

function explain(error: unknown, emailing = false) {
  if (error instanceof AuthError) {
    if (error.status === 429)
      return "Too many tries just now. Please wait a few minutes and try again.";
    switch (error.code) {
      case "invalid_credentials":
        return "That email and password don’t match. Check them and try again.";
      case "weak_password":
        return "That password is too easy to guess. Try a longer one.";
      case "same_password":
        return "That is already your password. Choose a new one.";
      case "email_address_invalid":
      case "validation_failed":
        return "Check the email address and try again.";
      case "signup_disabled":
        return "New accounts are closed at the moment.";
    }
  }
  if (emailing && error instanceof AuthError && error.status >= 500)
    return "We couldn’t send the email just now. Please try again in a few minutes.";
  return "We couldn’t reach the account service. Please try again in a moment.";
}

function validEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Ties the emailed link to this browser, so an intercepted link is no use alone. */
async function startEmailLink(purpose: "signup" | "recovery") {
  const verifier = randomBytes(48).toString("base64url");
  (await cookies()).set(VERIFIER_COOKIE, `${purpose}:${verifier}`, {
    ...cookieBase,
    maxAge: 60 * 60 * 24,
  });
  return {
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "s256",
  };
}

async function openNewPassword() {
  (await cookies()).set(RECOVERY_COOKIE, "1", {
    ...cookieBase,
    maxAge: 15 * 60,
  });
}

function requireAccounts() {
  if (!readerAccountsEnabled) throw new Error("Reader accounts are not open.");
}

export async function signUp(
  _previous: AccountFormState,
  data: FormData,
): Promise<AccountFormState> {
  requireAccounts();
  const name = value(data, "name").slice(0, 40);
  const email = value(data, "email").toLowerCase();
  const password = String(data.get("password") ?? "");
  const fail = (message: string): AccountFormState => ({
    status: "error",
    message,
    name,
    email,
  });

  if (name.length < 2)
    return fail("Tell us your name, with at least 2 letters.");
  if (!validEmail(email)) return fail("Check the email address and try again.");
  if (password.length < MIN_PASSWORD_LENGTH)
    return fail(
      `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`,
    );
  if (data.get("agree") !== "on")
    return fail(
      "Please confirm your age and that you have read the privacy page.",
    );

  let session: Partial<AuthSession>;
  try {
    session = await authRequest<Partial<AuthSession>>(`/signup?${redirectTo}`, {
      email,
      password,
      data: { name },
      ...(await startEmailLink("signup")),
    });
  } catch (error) {
    // Never say that an address already has an account: that is private.
    if (
      error instanceof AuthError &&
      ["user_already_exists", "email_exists"].includes(error.code)
    )
      return { status: "sent", email };
    return fail(explain(error, true));
  }
  if (!session.access_token) return { status: "sent", email };
  await saveSession(session as AuthSession);
  redirect("/app");
}

export async function resendConfirmation(
  _previous: AccountFormState,
  data: FormData,
): Promise<AccountFormState> {
  requireAccounts();
  const email = value(data, "email").toLowerCase();
  try {
    await authRequest(`/resend?${redirectTo}`, {
      type: "signup",
      email,
      ...(await startEmailLink("signup")),
    });
  } catch (error) {
    return { status: "error", message: explain(error, true), email };
  }
  return {
    status: "done",
    message: "Sent. Check your inbox and spam folder.",
    email,
  };
}

export async function logIn(
  _previous: AccountFormState,
  data: FormData,
): Promise<AccountFormState> {
  requireAccounts();
  const email = value(data, "email").toLowerCase();
  try {
    await saveSession(
      await authRequest<AuthSession>("/token?grant_type=password", {
        email,
        password: String(data.get("password") ?? ""),
      }),
    );
  } catch (error) {
    if (error instanceof AuthError && error.code === "email_not_confirmed")
      return { status: "unconfirmed", email };
    return { status: "error", message: explain(error), email };
  }
  redirect("/app");
}

export async function requestPasswordReset(
  _previous: AccountFormState,
  data: FormData,
): Promise<AccountFormState> {
  requireAccounts();
  const email = value(data, "email").toLowerCase();
  if (!validEmail(email))
    return {
      status: "error",
      message: "Check the email address and try again.",
      email,
    };
  try {
    await authRequest(`/recover?${redirectTo}`, {
      email,
      ...(await startEmailLink("recovery")),
    });
  } catch (error) {
    return { status: "error", message: explain(error, true), email };
  }
  return { status: "sent", email };
}

/** Runs from a button, not on page load, so email scanners cannot use up the link. */
export async function confirmEmailLink(
  _previous: AccountFormState,
  data: FormData,
): Promise<AccountFormState> {
  requireAccounts();
  const code = value(data, "code");
  const tokenHash = value(data, "token_hash");
  const jar = await cookies();
  const [purpose, verifier] = (jar.get(VERIFIER_COOKIE)?.value ?? "").split(
    ":",
  );
  let recovery: boolean;

  try {
    if (tokenHash) {
      recovery = value(data, "type") === "recovery";
      await saveSession(
        await authRequest<AuthSession>("/verify", {
          type: recovery ? "recovery" : "email",
          token_hash: tokenHash,
        }),
      );
    } else {
      if (!code || !verifier) return { status: "unconfirmed" };
      recovery = purpose === "recovery";
      await saveSession(
        await authRequest<AuthSession>("/token?grant_type=pkce", {
          auth_code: code,
          code_verifier: verifier,
        }),
      );
    }
  } catch (error) {
    if (
      error instanceof AuthError &&
      error.status < 500 &&
      error.status !== 429
    )
      return { status: "unconfirmed" };
    return { status: "error", message: explain(error) };
  }
  jar.set(VERIFIER_COOKIE, "", { ...cookieBase, maxAge: 0 });
  if (recovery) {
    await openNewPassword();
    redirect("/account/new-password");
  }
  redirect("/app");
}

export async function setNewPassword(
  _previous: AccountFormState,
  data: FormData,
): Promise<AccountFormState> {
  requireAccounts();
  const password = String(data.get("password") ?? "");
  if (password.length < MIN_PASSWORD_LENGTH)
    return {
      status: "error",
      message: `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`,
    };
  const jar = await cookies();
  try {
    const token = jar.get(RECOVERY_COOKIE) ? await readerToken() : null;
    if (!token)
      return {
        status: "error",
        message: "This page has expired. Ask for a new password link.",
      };
    await authRequest("/user", { password }, { token, method: "PUT" });
    // Anyone else using the old password is logged out.
    await authRequest("/logout?scope=others", undefined, { token }).catch(
      () => undefined,
    );
  } catch (error) {
    return { status: "error", message: explain(error) };
  }
  jar.set(RECOVERY_COOKIE, "", { ...cookieBase, maxAge: 0 });
  redirect("/app");
}

export async function logOut() {
  const token = await readerToken().catch(() => null);
  if (token)
    await authRequest("/logout?scope=local", undefined, { token }).catch(
      () => undefined,
    );
  await clearSession();
}

export async function deleteAccount(
  _previous: AccountFormState,
  data: FormData,
): Promise<AccountFormState> {
  requireAccounts();
  try {
    const token = await readerToken();
    if (!token)
      return {
        status: "error",
        message: "Log in again, then delete your account.",
      };
    const { email } = tokenReader(token);
    // Ask for the password again, so an unlocked phone is not enough.
    const fresh = await authRequest<AuthSession>("/token?grant_type=password", {
      email,
      password: String(data.get("password") ?? ""),
    });
    const response = await serviceFetch(
      "/rest/v1/rpc/delete_own_account",
      fresh.access_token,
      { method: "POST", body: "{}" },
    );
    if (response.status === 403)
      return {
        status: "error",
        message:
          "This is a staff account. Ask the site administrator to remove it.",
      };
    if (!response.ok) throw new Error("Delete failed");
  } catch (error) {
    if (error instanceof AuthError && error.code === "invalid_credentials")
      return { status: "error", message: "That password isn’t right." };
    return { status: "error", message: explain(error) };
  }
  await clearSession();
  return { status: "done" };
}
