"use client";

import Image from "next/image";
import { useId, useRef } from "react";

import type { BookAuthorProfile } from "@/lib/content-types";

/** The author's photo and name; clicking opens a short introduction. */
export function AuthorIntro({ profile }: { profile: BookAuthorProfile }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="group focus-visible:outline-brand-orange hover:border-brand-orange mt-4 inline-flex cursor-pointer items-center gap-3 rounded-full border border-black/10 bg-white py-1.5 pr-5 pl-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <span className="border-brand-orange relative size-14 shrink-0 overflow-hidden rounded-full border-2">
          <Image
            src={profile.photo.src}
            alt=""
            fill
            sizes="112px"
            className="origin-[50%_22%] scale-[1.35] object-cover object-top"
          />
        </span>
        <span>
          <span className="block text-sm font-semibold">{profile.name}</span>
          <span className="text-brand-orange-deep block text-xs font-semibold underline-offset-4 group-hover:underline">
            Meet the author
          </span>
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="circle-dialog"
        onClick={(event) => {
          // Clicking outside the card closes it.
          if (
            event.target === dialogRef.current ||
            event.target === bodyRef.current
          )
            close();
        }}
      >
        <div ref={bodyRef} className="circle-dialog-body">
          <div className="circle-dialog-card overflow-hidden">
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="bg-paper hover:bg-peach focus-visible:outline-brand-orange absolute top-3 right-3 z-10 inline-flex size-11 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-4"
              >
                <path
                  d="m6 6 12 12M18 6 6 18"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <div className="bg-peach flex items-end gap-4 px-5 pt-6 sm:gap-6 sm:px-7">
              <Image
                src={profile.photo.src}
                alt={profile.photo.alt}
                width={720}
                height={960}
                sizes="176px"
                className="h-auto w-32 shrink-0 rounded-t-2xl sm:w-44"
              />
              <div className="min-w-0 pb-6">
                <p
                  lang="am"
                  className="text-brand-orange-deep text-sm font-bold"
                >
                  ደራሲውን ይተዋወቁ
                </p>
                <h2
                  id={titleId}
                  lang="am"
                  className="font-display mt-1 text-2xl leading-tight font-semibold sm:text-3xl"
                >
                  {profile.name}
                </h2>
              </div>
            </div>
            <div
              lang="am"
              className="text-ink/80 grid gap-3 px-5 py-6 text-[0.95rem] leading-7 sm:px-7"
            >
              {profile.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
