import Link from "next/link";

import { Button } from "@/components/ui/button";
import { categories } from "@/lib/content/learn-catalog";

export type LearnQuery = Record<string, string | string[] | undefined>;

export function readFilter(query: LearnQuery, key: string) {
  const value = query[key];
  return typeof value === "string" ? value.trim() : "";
}

export function matchesSearch(query: string, ...fields: string[]) {
  const text = fields.join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((term) => text.includes(term));
}

const courseFilters = [
  [
    "level",
    "Difficulty",
    [
      ["Beginner", "Beginner"],
      ["Intermediate", "Intermediate"],
    ],
  ],
  [
    "format",
    "Format",
    [
      ["Reading and practice", "Reading and practice"],
      ["Media and practice", "Media and practice"],
    ],
  ],
  [
    "duration",
    "Duration",
    [
      ["short", "Up to 30 minutes"],
      ["long", "Over 30 minutes"],
    ],
  ],
  ["collection", "Collection", [["featured", "Featured"]]],
] as const;

export function CatalogFilters({
  query,
  courses = false,
}: {
  query: LearnQuery;
  courses?: boolean;
}) {
  const action = courses ? "/learn/courses" : "/learn/resources";
  const filters = [
    ["category", "Category", Object.entries(categories)],
    ...(courses ? courseFilters : []),
  ] as const;
  const inputClass =
    "border-ink/20 bg-white rounded-lg border px-3 py-2 min-h-11 w-full";

  return (
    <form
      action={action}
      role="search"
      aria-label={courses ? "Find courses" : "Find resources"}
      className="border-ink/15 bg-paper grid gap-4 rounded-2xl border p-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      <label className="grid gap-1.5 text-sm font-bold">
        Search
        <input
          className={inputClass}
          name="q"
          type="search"
          defaultValue={readFilter(query, "q")}
        />
      </label>
      {filters.map(([name, label, options]) => (
        <label key={name} className="grid gap-1.5 text-sm font-bold">
          {label}
          <select
            name={name}
            className={inputClass}
            defaultValue={readFilter(query, name)}
          >
            <option value="">All</option>
            {options.map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </label>
      ))}
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2 lg:col-span-3">
        <Button type="submit">Apply filters</Button>
        <Link
          href={action}
          className="text-brand-orange-deep text-sm font-bold underline underline-offset-4"
        >
          Clear filters
        </Link>
      </div>
    </form>
  );
}
