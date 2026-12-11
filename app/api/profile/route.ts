import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { serverError } from "@/lib/api-guard";
import { dashboardAccessFor, getNemuUser } from "../../auth";
import { applyOwnerEdit, type OwnerEdit } from "@/lib/owner-profile";
import { seedProfiles } from "@/lib/seed-profiles";

function cleanPublicId(value: unknown) {
  return String(value ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 96);
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const publicId = cleanPublicId(url.searchParams.get("id"));
    if (publicId.length < 3) return Response.json({ error: "invalid profile id" }, { status: 400 });
    const db = createSupabaseAdminClient();
    const { data: profile, error } = await db
      .from("profiles")
      .select("data,updated_at")
      .eq("public_id", publicId)
      .maybeSingle();
    if (error) throw error;
    if (!profile) return Response.json({ profile: null }, { status: 404 });
    const stored = profile.data as {
      theme?: string;
      links?: unknown[];
      name?: string;
      bio?: string;
      profileImage?: string;
      products?: unknown[];
      emailCapture?: boolean;
    };
    const publicProfile = {
      theme: stored.theme,
      links: stored.links ?? [],
      name: stored.name,
      bio: stored.bio,
      profileImage: stored.profileImage,
      products: stored.products ?? [],
      emailCapture: Boolean(stored.emailCapture),
    };
    return Response.json({ profile: publicProfile, updatedAt: profile.updated_at });
  } catch (error) {
    return serverError(error, "Unable to load profile", "profile:get");
  }
}

export async function POST(request: Request) {
  try {
    const user = await getNemuUser();
    if (!user) {
      return Response.json(
        { error: "Admin session expired. Please log in again." },
        { status: 401, headers: { "cache-control": "no-store" } },
      );
    }
    const access = dashboardAccessFor(user);
    if (!access) {
      return Response.json(
        { error: "Dashboard access required." },
        { status: 403, headers: { "cache-control": "no-store" } },
      );
    }

    const payload = (await request.json()) as { publicId?: string; profile?: unknown; edit?: OwnerEdit };

    // Name, bio and links only: owners for their own profile, admin for any.
    if (payload.edit !== undefined) {
      const slug = cleanPublicId(payload.publicId);
      if (access.role === "owner" && slug !== access.slug) {
        return Response.json({ error: "Kamu hanya bisa mengubah profilmu sendiri." }, { status: 403 });
      }
      return saveOwnerEdit(slug, payload.edit);
    }
    if (access.role !== "admin") {
      return Response.json({ error: "Admin access required." }, { status: 403 });
    }

    const publicId = cleanPublicId(payload.publicId);
    if (publicId.length < 3) {
      return Response.json({ error: "valid profile id is required" }, { status: 400 });
    }
    if (!payload.profile || typeof payload.profile !== "object") {
      return Response.json({ error: "profile is required" }, { status: 400 });
    }
    const serialized = JSON.stringify(payload.profile);
    if (serialized.length > 3_000_000) {
      return Response.json({ error: "profile is too large" }, { status: 413 });
    }
    const db = createSupabaseAdminClient();
    const updatedAt = new Date().toISOString();
    const { error: upsertError } = await db.from("profiles").upsert({
      public_id: publicId,
      edit_token_hash: "supabase-admin",
      data: payload.profile,
      updated_at: updatedAt,
    }, {
      onConflict: "public_id",
    });
    if (upsertError) throw upsertError;
    return Response.json({ ok: true, publicId });
  } catch (error) {
    return serverError(error, "Unable to save profile", "profile:post");
  }
}

/** Saves a name, bio and links edit, keeping the rest of the stored profile. */
async function saveOwnerEdit(slug: string, edit: OwnerEdit | undefined) {
  if (slug.length < 3) {
    return Response.json({ error: "valid profile id is required" }, { status: 400 });
  }
  if (!edit || typeof edit !== "object") {
    return Response.json({ error: "Perubahan tidak terbaca." }, { status: 400 });
  }

  const db = createSupabaseAdminClient();
  const { data: row, error } = await db
    .from("profiles")
    .select("data")
    .eq("public_id", slug)
    .maybeSingle();
  if (error) throw error;
  const current = (row?.data ?? seedProfiles[slug] ?? {}) as Record<string, unknown>;

  const result = applyOwnerEdit(current, edit);
  if ("error" in result) return Response.json({ error: result.error }, { status: 400 });

  const { error: upsertError } = await db.from("profiles").upsert(
    {
      public_id: slug,
      edit_token_hash: "supabase-owner",
      data: result.data,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "public_id" },
  );
  if (upsertError) throw upsertError;
  return Response.json({ ok: true, profile: result.data }, { headers: { "cache-control": "no-store" } });
}
