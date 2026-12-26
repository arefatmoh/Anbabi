import Image from "next/image";

import { CycleDialog } from "@/components/cycle/cycle-dialog";
import type { BookAuthorProfile } from "@/lib/content-types";

/** The author's photo and name; clicking opens a short introduction. */
export function AuthorIntro({
  name,
  profile,
}: {
  name: string;
  profile: BookAuthorProfile;
}) {
  return (
    <CycleDialog
      label={profile.name}
      className="focus-visible:outline-brand-orange text-ink hover:text-brand-orange-deep inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full pr-1 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
      trigger={
        <>
          {profile.photo ? (
            <span className="border-brand-orange relative size-10 shrink-0 overflow-hidden rounded-full border-2">
              <Image
                src={profile.photo.src}
                alt=""
                fill
                sizes="80px"
                unoptimized={profile.photo.src.startsWith("https://")}
                className="origin-[50%_22%] scale-[1.35] object-cover object-top"
              />
            </span>
          ) : null}
          <span className="decoration-brand-orange underline decoration-2 underline-offset-4">
            {name}
          </span>
          <span className="sr-only">Meet the author</span>
        </>
      }
    >
      <div className="bg-peach flex items-end gap-4 px-5 pt-6 sm:gap-6 sm:px-7">
        {profile.photo ? (
          <Image
            src={profile.photo.src}
            alt={profile.photo.alt}
            width={720}
            height={960}
            sizes="176px"
            unoptimized={profile.photo.src.startsWith("https://")}
            className="h-auto w-32 shrink-0 rounded-t-2xl sm:w-44"
          />
        ) : null}
        <div lang="am" className="min-w-0 pb-6">
          <p className="text-brand-orange-deep text-sm font-bold">
            ደራሲውን ይተዋወቁ
          </p>
          <h2 className="font-display mt-1 text-2xl leading-tight font-semibold sm:text-3xl">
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
    </CycleDialog>
  );
}
