"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { contentConfig, contentRequest } from "@/lib/content/supabase";
import { editorToken, sessionCookie } from "./session";

function value(data: FormData, name: string) {
  return String(data.get(name) ?? "").trim();
}

export async function signIn(data: FormData) {
  const jar = await cookies();
  jar.set(sessionCookie, "", { path: "/admin", maxAge: 0 });
  try {
    const session = await contentRequest<{
      access_token: string;
      expires_in: number;
    }>("/auth/v1/token?grant_type=password", undefined, {
      method: "POST",
      body: JSON.stringify({
        email: value(data, "email"),
        password: String(data.get("password") ?? ""),
      }),
    });
    jar.set(sessionCookie, session.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: session.expires_in,
      path: "/admin",
    });
  } catch {
    redirect("/admin?notice=signin");
  }
  if (!(await editorToken())) {
    jar.set(sessionCookie, "", { path: "/admin", maxAge: 0 });
    redirect("/admin?notice=role");
  }
  redirect("/admin");
}

export async function signOut() {
  (await cookies()).set(sessionCookie, "", { path: "/admin", maxAge: 0 });
  redirect("/admin");
}

async function uploadCycleImage(file: File, token: string) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const matches = (offset: number, signature: number[]) =>
    signature.every((byte, index) => bytes[offset + index] === byte);
  const format = matches(0, [255, 216, 255])
    ? { extension: "jpg", mime: "image/jpeg" }
    : matches(0, [137, 80, 78, 71, 13, 10, 26, 10])
      ? { extension: "png", mime: "image/png" }
      : matches(0, [82, 73, 70, 70]) && matches(8, [87, 69, 66, 80])
        ? { extension: "webp", mime: "image/webp" }
        : null;
  const config = contentConfig();
  if (!format || file.size > 4 * 1024 * 1024 || !config) return null;
  const path = `book-covers/cycles/${crypto.randomUUID()}.${format.extension}`;
  await contentRequest(`/storage/v1/object/${path}`, token, {
    method: "POST",
    headers: { "Content-Type": format.mime },
    body: file,
  });
  return `${config.url}/storage/v1/object/public/${path}`;
}

export async function changeBookArchive(data: FormData) {
  const token = await editorToken();
  if (!token) redirect("/admin?notice=signin");

  const id = value(data, "id");
  const intent = value(data, "intent");
  if (
    !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id) ||
    (intent !== "archive" && intent !== "restore")
  )
    redirect("/admin?section=books&notice=invalid");

  const archive = intent === "archive";
  const entryPath = `/admin?section=books&id=${id}`;
  let linked = false;
  try {
    if (archive) {
      const cycles = await contentRequest<{ id: string }[]>(
        `/rest/v1/reading_cycles?select=id&book_id=eq.${id}&approved_for_production=eq.true&is_mock=eq.false&status=in.(upcoming,active,closing,completed)&limit=1`,
        token,
      );
      linked = cycles.length > 0;
    }
    if (!linked) {
      const [updated] = await contentRequest<{ id: string }[]>(
        `/rest/v1/books?id=eq.${id}&status=${archive ? "neq" : "eq"}.archived`,
        token,
        {
          method: "PATCH",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({
            status: archive ? "archived" : "draft",
            approved_for_production: false,
          }),
        },
      );
      if (!updated) throw new Error("The book status changed.");
    }
  } catch {
    redirect(entryPath + "&notice=book-archive-error");
  }
  if (linked) redirect(entryPath + "&notice=book-in-use");
  revalidatePath("/", "layout");
  redirect(
    archive
      ? "/admin?section=books&notice=book-archived"
      : entryPath + "&notice=book-restored",
  );
}

/** For a button inside the edit form: React replaces the name of a button that has its own action. */
export async function archiveBook(data: FormData) {
  data.set("intent", "archive");
  await changeBookArchive(data);
}

export async function saveCycle(data: FormData) {
  const token = await editorToken();
  if (!token) redirect("/admin?notice=signin");

  const id = value(data, "id");
  const bookId = value(data, "book_id");
  const slug = value(data, "slug");
  const title = value(data, "title");
  const description = value(data, "short_description");
  const intent = value(data, "intent");
  const status = intent === "draft" ? "draft" : value(data, "status");
  const publish = intent === "publish";
  const image = data.get("image_file");
  const file = image instanceof File && image.size > 0 ? image : null;
  const removeImage = value(data, "remove_image") === "yes";
  let imageUrl = value(data, "image_url");
  const imageAlt = value(data, "image_alt").slice(0, 250);
  const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
  const back = `/admin?section=cycle${uuid.test(id) ? `&id=${id}` : "&new=1"}`;
  if (
    (id && !uuid.test(id)) ||
    !uuid.test(bookId) ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    slug.length > 120 ||
    !title ||
    title.length > 180 ||
    !description ||
    description.length > 4000 ||
    (!publish && intent !== "draft") ||
    !["draft", "upcoming", "active", "closing", "completed"].includes(status) ||
    (publish && status === "draft")
  )
    redirect(back + "&notice=invalid");

  if (publish) {
    const [book] = await contentRequest<{ id: string }[]>(
      `/rest/v1/books?select=id&id=eq.${bookId}&status=in.(recommended,current,upcoming,completed)&approved_for_production=eq.true&is_mock=eq.false`,
      token,
    ).catch(() => []);
    if (!book) redirect(back + "&notice=cycle-book");
  }
  if (file || imageUrl || removeImage) {
    try {
      await contentRequest(
        "/rest/v1/reading_cycles?select=image_url&limit=0",
        token,
      );
    } catch {
      redirect(back + "&notice=cycle-image-setup");
    }
  }
  if (file) {
    try {
      imageUrl = (await uploadCycleImage(file, token)) ?? "";
    } catch {
      redirect(back + "&notice=cycle-image-upload");
    }
    if (!imageUrl) redirect(back + "&notice=cycle-image-invalid");
  } else if (imageUrl && !removeImage) {
    const valid =
      URL.canParse(imageUrl) &&
      (() => {
        const url = new URL(imageUrl);
        return url.protocol === "https:" && !url.username && !url.password;
      })();
    if (!valid || imageUrl.length > 2000)
      redirect(back + "&notice=cycle-image-invalid");
  }
  let savedId: string;
  try {
    const [saved] = await contentRequest<{ id: string }[]>(
      `/rest/v1/reading_cycles${id ? `?id=eq.${id}` : ""}`,
      token,
      {
        method: id ? "PATCH" : "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          book_id: bookId,
          title,
          slug,
          short_description: description,
          date_label: value(data, "date_label").slice(0, 180) || null,
          duration_label: value(data, "duration_label").slice(0, 180) || null,
          target_label: value(data, "target_label").slice(0, 180) || null,
          why_selected: value(data, "why_selected").slice(0, 4000) || null,
          prompts: value(data, "prompts")
            .slice(0, 6000)
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean),
          status,
          status_label: {
            active: "Currently reading",
            closing: "Closing soon",
            upcoming: "Upcoming",
            completed: "Completed",
            draft: "Draft",
          }[status],
          featured: publish && (status === "active" || status === "closing"),
          approved_for_production: publish,
          ...(removeImage && !file
            ? { image_url: null, image_alt: null }
            : imageUrl
              ? { image_url: imageUrl, image_alt: imageAlt || null }
              : {}),
          ...(publish || !id ? { is_mock: false } : {}),
        }),
      },
    );
    if (!saved) throw new Error("No cycle was saved.");
    savedId = saved.id;
  } catch {
    redirect(back + "&notice=cycle-save");
  }
  revalidatePath("/", "layout");
  redirect(
    `/admin?section=cycle&id=${savedId}&notice=${publish ? "published" : "draft"}`,
  );
}

export async function saveContent(data: FormData) {
  const token = await editorToken();
  if (!token) redirect("/admin?notice=signin");

  const section = value(data, "section");
  const table =
    section === "books"
      ? "books"
      : section === "blog"
        ? "blog_posts"
        : section === "programs"
          ? "programs"
          : null;
  if (!table) redirect("/admin");
  const id = value(data, "id");
  const slug = value(data, "slug");
  const title = value(data, "title");
  const description = value(data, "description");
  const byline = value(data, "byline");
  const body = value(data, "body");
  const cover = value(data, "cover");
  const publicLink = value(data, "link");
  const publish = value(data, "intent") === "publish";
  const returnTo = `/admin?section=${section}${id ? `&id=${encodeURIComponent(id)}` : "&new=1"}`;
  const https = (input: string) => {
    try {
      return new URL(input).protocol === "https:";
    } catch {
      return false;
    }
  };
  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    slug.length > 120 ||
    !title ||
    title.length > 180 ||
    !description ||
    !byline ||
    byline.length > 180 ||
    description.length > 4000 ||
    body.length > 60000 ||
    (section === "blog" && !body) ||
    (id && !/^[\da-f-]{36}$/i.test(id)) ||
    (cover && !https(cover) && !/^\/assets\/[\w./-]+$/.test(cover)) ||
    (publicLink && !https(publicLink))
  ) {
    redirect(returnTo + "&notice=invalid");
  }
  const common = {
    slug,
    title,
    cover_url: cover || null,
    cover_alt: cover ? title : null,
    approved_for_production: publish,
    ...(publish || !id ? { is_mock: false } : {}),
  };
  const payload =
    section === "books"
      ? {
          ...common,
          author: byline,
          description,
          category: value(data, "category") || "Books",
          long_description: body || null,
          status: publish ? "recommended" : "draft",
        }
      : section === "blog"
        ? {
            ...common,
            author_display_name: byline,
            excerpt: description,
            body: [
              {
                paragraphs: body
                  .split(/\n\s*\n/)
                  .map((part) => part.trim())
                  .filter(Boolean),
              },
            ],
            status: publish ? "published" : "draft",
            ...(publish ? { published_at: new Date().toISOString() } : {}),
          }
        : {
            ...common,
            program_type: byline,
            description,
            registration_link: publicLink || null,
            status: publish ? (publicLink ? "open" : "upcoming") : "draft",
          };
  try {
    if (id && section === "blog" && "body" in payload) {
      const [existing] = await contentRequest<
        { body: { paragraphs: string[] }[]; published_at: string | null }[]
      >(`/rest/v1/blog_posts?id=eq.${id}&select=body,published_at`, token);
      if (!existing) throw new Error("Entry no longer exists.");
      if (
        Array.isArray(existing.body) &&
        existing.body
          .flatMap((part) => part?.paragraphs ?? [])
          .join("\n\n")
          .trim() === body
      ) {
        payload.body = existing.body;
      }
      if (publish && existing.published_at)
        payload.published_at = existing.published_at;
    }
    const rows = await contentRequest<{ id: string; published_at?: string }[]>(
      `/rest/v1/${table}${id ? `?id=eq.${encodeURIComponent(id)}${section === "books" ? "&status=neq.archived" : ""}` : ""}`,
      token,
      {
        method: id ? "PATCH" : "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(payload),
      },
    );
    if (!rows.length) throw new Error("No entry was saved.");
  } catch {
    redirect(returnTo + "&notice=save");
  }
  revalidatePath("/", "layout");
  redirect(
    `/admin?section=${section}&notice=${publish ? "published" : "draft"}`,
  );
}
