import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ownerInboxStatus, requireDashboardAccess } from "../../auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { seedProfiles } from "@/lib/seed-profiles";
import OwnerDashboard from "../../app/OwnerDashboard";
import type { PublicProfile } from "../PublicProfileClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Dashboard | NEMU Link Bio" },
  robots: { index: false, follow: false },
};

function cleanSlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9_-]/g, "").slice(0, 96);
}

export default async function ProfileDashboardPage({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string; verification?: string }>;
}) {
  const slug = cleanSlug((await params).slug);
  const access = await requireDashboardAccess();

  // An owner who opens someone else's dashboard goes to their own.
  if (access.role === "owner" && access.slug !== slug) redirect(`/${access.slug}/dashboard`);

  const db = createSupabaseAdminClient();
  const { data } = await db.from("profiles").select("data").eq("public_id", slug).maybeSingle();
  const stored = (data?.data && typeof data.data === "object" ? data.data : seedProfiles[slug]) as
    | Partial<PublicProfile>
    | undefined;
  if (!stored) notFound();

  const profile: PublicProfile = {
    theme: stored.theme || seedProfiles[slug]?.theme || "classic",
    name: stored.name || slug,
    bio: stored.bio ?? "",
    links: Array.isArray(stored.links) ? stored.links : [],
    profileImage: stored.profileImage,
    products: [],
    // The pinned card is defined in code, like on the public page.
    promo: seedProfiles[slug]?.promo,
  };

  const { tab, verification } = await searchParams;
  const emailChange = access.role === "owner" ? {
    pending: access.user.pendingEmail,
    status: await ownerInboxStatus(access),
    failed: verification === "failed",
  } : null;
  return <OwnerDashboard slug={slug} email={access.user.email} profile={profile}
    accountOpen={tab === "account"} emailChange={emailChange} />;
}
