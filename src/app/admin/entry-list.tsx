import Link from "next/link";
import {
  Cover,
  StatusPill,
  inputClass,
  isPublished,
  panelClass,
  primaryButton,
  quietButton,
  sections,
  type Entry,
  type SectionKey,
} from "./ui";

export type StatusFilter = "" | "draft" | "published" | "archived";

const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Africa/Addis_Ababa",
});

function matchesStatus(entry: Entry, status: StatusFilter) {
  if (status === "archived") return entry.status === "archived";
  if (entry.status === "archived") return false;
  return !status || isPublished(entry) === (status === "published");
}

export function EntryList({
  section,
  entries,
  covers,
  search,
  status,
}: {
  section: SectionKey;
  entries: Entry[];
  covers: Map<string, string | null | undefined>;
  search: string;
  status: StatusFilter;
}) {
  const { label, item } = sections[section];
  const visible = entries.filter(
    (entry) =>
      matchesStatus(entry, status) &&
      `${entry.title} ${entry.slug} ${entry.author ?? entry.author_display_name ?? ""}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const searchQuery = search ? `&q=${encodeURIComponent(search)}` : "";
  const filters: [StatusFilter, string][] = [
    ["", "All"],
    ["published", "Published"],
    ["draft", "Drafts"],
    ...(section === "books" ||
    entries.some((entry) => entry.status === "archived")
      ? ([["archived", "Archived"]] as [StatusFilter, string][])
      : []),
  ];

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl">{label}</h1>
        <div className="flex flex-wrap gap-3">
          <Link href={sections[section].page} className={quietButton}>
            View on website
          </Link>
          <Link
            href={`/admin?section=${section}&new=1`}
            className={primaryButton}
          >
            Add {item}
          </Link>
        </div>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-1">
          {filters.map(([key, name]) => (
            <Link
              key={name}
              href={`/admin?section=${section}${key ? `&status=${key}` : ""}${searchQuery}`}
              aria-current={status === key ? "true" : undefined}
              className="aria-[current=true]:bg-ink hover:bg-ink/5 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold aria-[current=true]:text-white sm:px-4"
            >
              {name}
              <span className="font-normal tabular-nums">
                {entries.filter((entry) => matchesStatus(entry, key)).length}
              </span>
            </Link>
          ))}
        </nav>
        <form
          method="get"
          action="/admin"
          role="search"
          className="flex w-full gap-2 sm:w-auto"
        >
          <input type="hidden" name="section" value={section} />
          {status && <input type="hidden" name="status" value={status} />}
          <input
            name="q"
            type="search"
            aria-label={`Search ${label.toLowerCase()}`}
            placeholder={`Search ${label.toLowerCase()}`}
            maxLength={120}
            defaultValue={search}
            className={`${inputClass} sm:w-56`}
          />
          <button className={quietButton}>Search</button>
        </form>
      </div>
      {visible.length ? (
        <ul className="border-ink/10 divide-ink/10 divide-y overflow-hidden rounded-2xl border bg-white">
          {visible.map((entry) => {
            const detail =
              entry.author ??
              entry.author_display_name ??
              entry.program_type ??
              entry.date_label;
            return (
              <li key={entry.id}>
                <Link
                  href={`/admin?section=${section}&id=${entry.id}`}
                  className="hover:bg-peach/25 focus-visible:outline-brand-orange-deep flex items-center gap-4 px-4 py-3 -outline-offset-2 sm:px-5"
                >
                  <Cover
                    src={covers.get(entry.id)}
                    title={entry.title}
                    className="h-16 w-12"
                  />
                  <span className="grid min-w-0 flex-1 gap-x-6 gap-y-1.5 sm:grid-cols-[minmax(0,1fr)_9rem_6.5rem] sm:items-center">
                    <span className="min-w-0">
                      <span className="line-clamp-2 font-bold">
                        {entry.title}
                      </span>
                      {detail && (
                        <span className="text-ink/70 block truncate text-sm">
                          {detail}
                        </span>
                      )}
                    </span>
                    <StatusPill entry={entry} />
                    {entry.updated_at && (
                      <span className="text-ink/70 hidden text-sm sm:block">
                        <span className="sr-only">Last changed </span>
                        {date.format(new Date(entry.updated_at))}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={`${panelClass} py-12 text-center`}>
          <p className="font-display text-2xl">
            {search
              ? `Nothing matches “${search}”`
              : status
                ? "Nothing here"
                : `No ${label.toLowerCase()} yet`}
          </p>
          {search || status ? (
            <Link
              href={`/admin?section=${section}`}
              className={`${quietButton} mt-4`}
            >
              Show all
            </Link>
          ) : (
            <p className="text-ink/70 mt-2">
              Add your first {item}. You can save it as a draft before
              publishing.
            </p>
          )}
        </div>
      )}
    </>
  );
}
