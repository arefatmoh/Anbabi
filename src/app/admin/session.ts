import { cookies } from "next/headers";
import { contentRequest } from "@/lib/content/supabase";

export const sessionCookie = "anbabi-editor-session";

export async function editorToken() {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return null;
  try {
    const role = await contentRequest<string | null>(
      "/rest/v1/rpc/current_profile_role",
      token,
      { method: "POST", body: "{}" },
    );
    return role && ["editor", "admin", "super_admin"].includes(role)
      ? token
      : null;
  } catch {
    return null;
  }
}
