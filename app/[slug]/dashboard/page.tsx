import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireDashboardAccess } from "../../auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { seedProfiles } from "@/lib/seed-profiles";
import OwnerDashboard, { type OwnerLinkDraft } from "../../app/OwnerDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Dashboard | NEMU Link Bio" },
  robots: { index: false, follow: false },
};

function cleanSlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9_-]/g, "").slice(0, 96);
}

export default async function ProfileDashboardPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = cleanSlug((await params).slug);
  const access = await requireDashboardAccess();

  // An owner who opens someone else's dashboard goes to their own.
  if (access.role === "owner" && access.slug !== slug) redirect(`/${access.slug}/dashboard`);

  const db = createSupabaseAdminClient();
  const { data } = await db.from("profiles").select("data").eq("public_id", slug).maybeSingle();
  const stored = (data?.data && typeof data.data === "object" ? data.data : seedProfiles[slug]) as
    | { name?: string; bio?: string; links?: OwnerLinkDraft[] }
    | undefined;
  if (!stored) notFound();

  return (
    <OwnerDashboard
      slug={slug}
      email={access.user.email}
      initialName={stored.name ?? slug}
      initialBio={stored.bio ?? ""}
      initialLinks={(stored.links ?? []).map(({ id, title, url, enabled }) => ({ id, title, url, enabled: enabled !== false }))}
    />
  );
}
