"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";

import { HelperFace } from "@/components/helper/helper-face";
import { guidedEngine, starterQuestions } from "@/lib/helper/guided-engine";
import type { HelperContext, HelperEngine, HelperLink, HelperReply } from "@/lib/helper/types";
import { cn } from "@/lib/utils";

/**
 * Which engine answers visitors. To switch to an AI engine later, implement
 * HelperEngine (for example a fetch to a server route that calls Claude) and
 * assign it here; the chat UI does not change.
 */
const engine: HelperEngine = guidedEngine;

const GREETING_KEY = "anbabi:helper-greeted";
const GREETING_DELAY_MS = 5000;

type ChatMessage =
  | { id: number; from: "helper"; reply: HelperReply }
  | { id: number; from: "visitor"; text: string };

const welcome: HelperReply = {
  text: "Hi, I'm the Anbabi helper! I can tell you what we're reading, help you join the circle, or point you to the right page. What can I do for you?",
  suggestions: starterQuestions,
};

function ReplyLink({ link, onNavigate }: { link: HelperLink; onNavigate: () => void }) {
  const className =
    "border-brand-orange-deep text-brand-orange-deep hover:bg-brand-orange-deep inline-flex min-h-9 items-center rounded-full border px-3.5 text-[0.8rem] font-bold transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange";
  if (link.external) {
    const opensTab = link.href.startsWith("http");
    return (
      <a href={link.href} className={className} {...(opensTab ? { target: "_blank", rel: "noreferrer" } : {})}>
        {link.label}
        {opensTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </a>
    );
  }
  return (
    <Link href={link.href} className={className} onClick={onNavigate}>
      {link.label}
    </Link>
  );
}

export function SiteHelper({ context }: { context: HelperContext }) {
  const baseId = useId();
  const [open, setOpen] = useState(false);
  const [greeting, setGreeting] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 0, from: "helper", reply: welcome }]);
  const [draft, setDraft] = useState("");
  const nextId = useRef(1);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  // A gentle hello a few seconds after a visitor arrives (once per visit), never a pop-up.
  useEffect(() => {
    let greeted = false;
    try {
      greeted = window.sessionStorage.getItem(GREETING_KEY) === "1";
    } catch {
      greeted = false;
    }
    if (greeted) return;
    const timer = window.setTimeout(() => setGreeting(true), GREETING_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const dismissGreeting = useCallback(() => {
    setGreeting(false);
    try {
      window.sessionStorage.setItem(GREETING_KEY, "1");
    } catch {
      // Storage unavailable: the greeting may show again next visit.
    }
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    launcherRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Keep the newest message in view.
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, thinking, open]);

  function toggle() {
    dismissGreeting();
    setOpen((value) => !value);
  }

  async function ask(question: string) {
    const text = question.trim();
    if (!text || thinking) return;
    setMessages((current) => [...current, { id: nextId.current++, from: "visitor", text }]);
    setDraft("");
    setThinking(true);
    try {
      const [reply] = await Promise.all([
        engine(text, context),
        new Promise((resolve) => window.setTimeout(resolve, 450)),
      ]);
      setMessages((current) => [...current, { id: nextId.current++, from: "helper", reply }]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: nextId.current++,
          from: "helper",
          reply: {
            text: "Sorry, something went wrong on my side. You can still reach the team directly.",
            links: [{ label: "Contact the team", href: "/contact" }],
          },
        },
      ]);
    } finally {
      setThinking(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(draft);
  }

  const panelId = `${baseId}-panel`;
  const titleId = `${baseId}-title`;
  const lastHelperId = [...messages].reverse().find((message) => message.from === "helper")?.id;

  return (
    <div className="site-helper">
      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-labelledby={titleId}
          className="site-helper-panel bg-paper border-ink/15 fixed z-[60] flex flex-col overflow-hidden rounded-3xl border"
        >
          <div className="bg-brand-orange flex items-center gap-3 px-4 py-3 text-white">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/20">
              <HelperFace className="h-9 w-8" />
            </span>
            <div className="min-w-0 flex-1">
              <p id={titleId} className="font-display text-lg leading-tight">
                Anbabi helper
              </p>
              <p className="text-xs text-white/90">Here to help you find your way</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close the helper"
              className="inline-flex size-10 items-center justify-center rounded-full hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <div ref={logRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite" aria-relevant="additions">
            {messages.map((message) =>
              message.from === "visitor" ? (
                <p key={message.id} className="bg-ink text-cream ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2 text-sm leading-6">
                  <span className="sr-only">You: </span>
                  {message.text}
                </p>
              ) : (
                <div key={message.id} className="flex items-start gap-2">
                  <HelperFace className="mt-0.5 h-8 w-7 shrink-0" />
                  <div className="min-w-0 max-w-[88%]">
                    <p className="border-ink/10 rounded-2xl rounded-tl-md border bg-white px-3.5 py-2.5 text-sm leading-6">
                      <span className="sr-only">Helper: </span>
                      {message.reply.text}
                    </p>
                    {message.reply.links?.length ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {message.reply.links.map((link) => (
                          <ReplyLink key={link.href} link={link} onNavigate={() => setOpen(false)} />
                        ))}
                      </div>
                    ) : null}
                    {message.id === lastHelperId && message.reply.suggestions?.length && !thinking ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {message.reply.suggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => void ask(suggestion)}
                            className="bg-peach/55 hover:bg-peach text-ink min-h-9 rounded-full px-3 text-left text-[0.8rem] font-semibold transition focus-visible:outline-2 focus-visible:outline-brand-orange"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              ),
            )}
            {thinking ? (
              <div className="flex items-center gap-2" role="status">
                <HelperFace className="h-8 w-7 shrink-0" />
                <span className="helper-typing border-ink/10 inline-flex gap-1 rounded-2xl border bg-white px-3.5 py-3">
                  <span />
                  <span />
                  <span />
                  <span className="sr-only">The helper is typing</span>
                </span>
              </div>
            ) : null}
          </div>

          <form onSubmit={onSubmit} className="border-ink/10 border-t bg-white px-3 py-3">
            <label htmlFor={`${baseId}-input`} className="sr-only">
              Ask the helper a question
            </label>
            <div className="border-ink/15 focus-within:border-brand-orange flex items-center gap-2 rounded-full border bg-white py-1 pr-1 pl-4 transition">
              <input
                ref={inputRef}
                id={`${baseId}-input`}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={300}
                autoComplete="off"
                placeholder="Ask about books, joining, programs…"
                className="placeholder:text-ink/45 min-w-0 flex-1 bg-transparent py-1.5 text-sm outline-none"
              />
              <button
                type="submit"
                disabled={!draft.trim() || thinking}
                aria-label="Send"
                className="bg-brand-orange-deep hover:bg-ink inline-flex size-9 shrink-0 items-center justify-center rounded-full text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange disabled:opacity-40"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h13M13 6l6 6-6 6" />
                </svg>
              </button>
            </div>
            <p className="text-ink/55 mt-2 text-center text-[0.7rem]">
              Answers come from this website. For anything else,{" "}
              <Link href="/contact" onClick={() => setOpen(false)} className="underline hover:text-ink">
                contact the team
              </Link>
              .
            </p>
          </form>
        </div>
      ) : null}

      {greeting && !open ? (
        <div className="site-helper-greeting border-ink/12 fixed z-[59] flex items-start gap-2 rounded-2xl border bg-white py-2.5 pr-2 pl-3.5">
          <button type="button" onClick={toggle} className="text-left text-sm leading-5 font-semibold">
            Hi! Need help finding your way?
          </button>
          <button
            type="button"
            onClick={dismissGreeting}
            aria-label="Dismiss the helper greeting"
            className="text-ink/50 hover:text-ink -mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      ) : null}

      <button
        ref={launcherRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? "Close the Anbabi helper" : "Open the Anbabi helper"}
        className={cn(
          "site-helper-launcher helper-face-host fixed z-[60]",
          open && "is-open",
          greeting && !open && "is-winking",
        )}
      >
        <HelperFace className="h-[3.6rem] w-[3.2rem]" />
      </button>
    </div>
  );
}
