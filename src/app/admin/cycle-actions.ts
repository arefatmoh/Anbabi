"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { CYCLES_TAG } from "@/lib/content/published-cycles";
import { getCycleSlugs } from "@/lib/content/repository";
import { contentConfig } from "@/lib/content/supabase";
import { isBookSlug } from "@/lib/reader/book-file";
import { serviceFetch } from "@/lib/reader/session";
import { bookLanguages } from "./cycle-fields";
import { editorToken } from "./session";

export type CycleFormState = { message: string };

const MAX_PICTURE = 4 * 1024 * 1024;

function lines(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function isDay(value: string) {
  const time = Date.parse(`${value}T00:00:00Z`);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(time) &&
    new Date(time).toISOString().startsWith(value)
  );
}

/** Stores a new picture, or keeps the one already in use. */
async function savePicture(data: FormData, name: string, token: string) {
  const file = data.get(name);
  if (!(file instanceof File) || file.size === 0) {
    const kept = String(data.get(`${name}_url`) ?? "");
    return /^(https:\/\/|\/assets\/[\w./-]+$)/.test(kept) && kept.length <= 2000
      ? kept
      : null;
  }
  const start = new Uint8Array(await file.slice(0, 3).arrayBuffer());
  if (
    file.size > MAX_PICTURE ||
    start[0] !== 255 ||
    start[1] !== 216 ||
    start[2] !== 255
  )
    throw new Error("picture");
  const path = `book-covers/cycles/${crypto.randomUUID()}.jpg`;
  const response = await serviceFetch(`/storage/v1/object/${path}`, token, {
    method: "POST",
    headers: { "Content-Type": "image/jpeg" },
    body: file,
  });
  if (!response.ok) throw new Error("picture");
  return `${contentConfig()?.url}/storage/v1/object/public/${path}`;
}

export async function saveCycle(
  _: CycleFormState,
  data: FormData,
): Promise<CycleFormState> {
  const token = await editorToken();
  if (!token)
    return {
      message:
        "Your staff session ended. Open the admin page in a new tab, sign in, then save here again.",
    };

  const text = (name: string, limit: number) =>
    String(data.get(name) ?? "")
      .trim()
      .slice(0, limit);
  const isNew = data.get("is_new") === "yes";
  const publish = data.get("intent") === "publish";
  const slug = text("slug", 121);
  const title = text("title", 160);
  const author = text("author", 180);
  const description = text("description", 4000);
  const pages = Number(text("page_count", 6));
  const start = text("start_date", 10);
  const end = text("end_date", 10);
  const language = text("language", 40);

  if (!title || !author) return { message: "Add the book’s title and author." };
  if (!isBookSlug(slug))
    return {
      message:
        "The link name can use small English letters, numbers and dashes, like atomic-habits.",
    };
  if (!description) return { message: "Add a short introduction." };
  if (!Number.isInteger(pages) || pages < 1 || pages > 5000)
    return { message: "Add the number of pages in the book." };
  if (!isDay(start) || !isDay(end))
    return { message: "Choose the first and last reading day." };
  if (end < start)
    return { message: "The last reading day must come after the first." };
  const taken = {
    message:
      "Another cycle already uses that link name. Choose a different one.",
  };
  if (isNew && (await getCycleSlugs()).includes(slug)) return taken;

  try {
    const [cover, photo] = await Promise.all([
      savePicture(data, "cover", token),
      savePicture(data, "author_photo", token),
    ]);
    if (publish && !cover) return { message: "Add the book’s cover picture." };
    const response = await serviceFetch(
      "/rest/v1/rpc/save_reading_cycle",
      token,
      {
        method: "POST",
        body: JSON.stringify({
          entry: {
            slug,
            is_new: isNew,
            publish,
            title,
            author,
            description,
            language: (bookLanguages as readonly string[]).includes(language)
              ? language
              : bookLanguages[0],
            genre: text("genre", 60) || null,
            page_count: pages,
            start_date: start,
            end_date: end,
            cover_url: cover,
            author_photo_url: photo,
            author_bio: lines(text("author_bio", 6000)),
            chapters: lines(text("chapters", 8000)),
            why_selected: text("why_selected", 4000) || null,
            prompts: lines(text("prompts", 6000)),
          },
        }),
      },
    );
    if (!response.ok) {
      const { code } = (await response.json()) as { code?: string };
      if (code === "23505") return taken;
      return {
        message:
          response.status === 404
            ? "One setup step is missing in Supabase: run migration 007, then save again."
            : "The cycle wasn’t saved. Nothing on the website changed. Try again in a moment.",
      };
    }
  } catch (error) {
    return {
      message:
        error instanceof Error && error.message === "picture"
          ? "A picture couldn’t be saved. Try a JPG or PNG photo."
          : "The service didn’t answer. Nothing on the website changed. Try again in a moment.",
    };
  }

  updateTag(CYCLES_TAG);
  revalidatePath("/", "layout");
  redirect(
    `/admin?section=cycle&cycle=${slug}&notice=${publish ? "cycle-live" : "cycle-draft"}`,
  );
}
