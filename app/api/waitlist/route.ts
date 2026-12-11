import { getNemuUser, isAdminUser } from "../../auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { clientIp, rateLimit, serverError, tooManyRequests } from "@/lib/api-guard";

function cleanName(value: unknown) {
  return String(value ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
}

function cleanEmail(value: unknown) {
  return String(value ?? "").trim().toLowerCase().slice(0, 254);
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: Request) {
  try {
    const wait = rateLimit(`waitlist:${clientIp(request)}`, 10, 10 * 60_000);
    if (wait) return tooManyRequests(wait, "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");

    const payload = (await request.json()) as { name?: unknown; email?: unknown };
    const name = cleanName(payload.name);
    const email = cleanEmail(payload.email);

    if (name.length < 2) {
      return Response.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return Response.json({ error: "Please enter a valid email." }, { status: 400 });
    }

    const db = createSupabaseAdminClient();
    const { data: existing, error: existingError } = await db
      .from("waitlist_entries")
      .select("id")
      .eq("email", email)
      .maybeSingle();
    if (existingError) throw existingError;

    if (!existing) {
      const { error: insertError } = await db
        .from("waitlist_entries")
        .insert({
          name,
          email,
          source: "landing",
        });
      if (insertError && insertError.code !== "23505") throw insertError;
    }

    // Same answer for new and existing emails, so the form cannot be used to
    // check who is on the list.
    return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    return serverError(error, "Unable to join the waitlist.", "waitlist:post");
  }
}

export async function GET() {
  try {
    const user = await getNemuUser();
    if (!user) {
      return Response.json(
        { error: "Admin session expired. Please log in again." },
        { status: 401, headers: { "cache-control": "no-store" } },
      );
    }
    if (!isAdminUser(user)) {
      return Response.json(
        { error: "Admin access required." },
        { status: 403, headers: { "cache-control": "no-store" } },
      );
    }

    const db = createSupabaseAdminClient();
    const { data: entries, error } = await db
      .from("waitlist_entries")
      .select("id,name,email,source,created_at")
      .order("created_at", { ascending: false })
      .limit(1000);
    if (error) throw error;

    return Response.json(
      {
        entries: (entries ?? []).map((entry) => ({
          id: entry.id,
          name: entry.name,
          email: entry.email,
          source: entry.source,
          createdAt: entry.created_at,
        })),
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    return serverError(error, "Unable to load the waitlist.", "waitlist:get");
  }
}
