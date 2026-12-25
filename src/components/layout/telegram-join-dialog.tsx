"use client";

import { useId, useRef } from "react";

import { ArrowIcon } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Account actions open this dialog while reader accounts are switched off;
 * membership happens in the Telegram community.
 */
export function TelegramJoinButton({
  label,
  className,
  onOpen,
}: {
  label: string;
  className?: string;
  onOpen?: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        className={className}
        aria-haspopup="dialog"
        onClick={() => {
          onOpen?.();
          dialogRef.current?.showModal();
        }}
      >
        {label}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="join-dialog"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current.close();
        }}
      >
        <div className="relative p-7 sm:p-9">
          <button
            type="button"
            aria-label="Close"
            className="hover:bg-peach focus-visible:outline-brand-orange absolute top-4 right-4 inline-flex size-10 items-center justify-center rounded-full focus-visible:outline-3"
            onClick={() => dialogRef.current?.close()}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <p className="font-note text-brand-orange-deep text-2xl">{label}</p>
          <h2 id={titleId} className="font-display mt-2 text-3xl leading-tight font-semibold sm:text-4xl">
            Join the circle on Telegram
          </h2>
          <p className="text-ink/72 mt-4 leading-7">
            Membership lives in our Telegram community. Join to get the current
            book, weekly reading prompts, discussions, and cycle updates.
          </p>
          <a
            href={siteConfig.telegramUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => dialogRef.current?.close()}
            className={cn(
              "group bg-brand-orange focus-visible:outline-brand-orange mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 font-bold text-white transition hover:bg-brand-orange-deep focus-visible:outline-3 focus-visible:outline-offset-4",
            )}
          >
            Open Telegram <ArrowIcon />
          </a>
        </div>
      </dialog>
    </>
  );
}
