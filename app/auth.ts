import { redirect } from "next/navigation";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { AuthServiceUnavailableError, isMissingAuthSession } from "@/lib/auth-errors";
import { enabledOwnerSlug } from "@/lib/profile-owners";
import { inboxStatus, type InboxStatus } from "@/lib/owner-email";

export type NemuUser = {
  id: string;
  ownerSlug: string | null;
  pendingEmail: string | null;
  displayName: string;
  email: string;
  fullName: string | null;
};

// The admin email lives only in the deployment environment, never in this
// public repository. When ADMIN_EMAIL is unset nobody is treated as admin.
export function adminEmail() {
  return process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
}

/** Resolve a login/recovery address against Auth's current email, not the seed. */
export async function dashboardLogin(email: string) {
  if (!email) return null;
  if (email === adminEmail()) return { role: "admin" as const };
  const { data, error } = await createSupabaseAdminClient()
    .rpc("profile_owner_for_login", { login_email: email })
    .maybeSingle<{ user_id: string; public_id: string }>();
  if (error) throw new AuthServiceUnavailableError();
  return data && enabledOwnerSlug(data.public_id) ? { role: "owner" as const, userId: data.user_id } : null;
}

export async function getNemuUser(): Promise<NemuUser | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) {
      if (isMissingAuthSession(error)) return null;
      throw new AuthServiceUnavailableError();
    }

    if (!user?.email || !user.email_confirmed_at) return null;
    let ownerSlug: string | null = null;
    if (user.email.toLowerCase() !== adminEmail()) {
      const { data, error: ownerError } = await createSupabaseAdminClient()
        .from("profile_owners").select("public_id").eq("user_id", user.id).maybeSingle();
      if (ownerError) throw new AuthServiceUnavailableError();
      ownerSlug = enabledOwnerSlug(data?.public_id);
    }
    const fullName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : null;

    return {
      id: user.id,
      ownerSlug,
      pendingEmail: user.new_email || null,
      displayName: fullName ?? user.email,
      email: user.email,
      fullName,
    };
  } catch (error) {
    if (isMissingAuthSession(error)) return null;
    // An unavailable Auth service is not evidence of an expired session.
    // Let API handlers return a retryable server error, not a false 401/logout.
    throw new AuthServiceUnavailableError();
  }
}

export function isAdminUser(user: NemuUser | null): user is NemuUser {
  const allowed = adminEmail();
  return Boolean(allowed) && user?.email.toLowerCase() === allowed;
}

export type DashboardAccess =
  | { user: NemuUser; role: "admin" }
  | { user: NemuUser; role: "owner"; slug: string };

export async function ownerInboxStatus(access: Extract<DashboardAccess, { role: "owner" }>): Promise<InboxStatus> {
  if (!access.user.pendingEmail) return "unavailable";
  const { data, error } = await createSupabaseAdminClient().rpc("owner_email_status", {
    owner_id: access.user.id,
    profile_slug: access.slug,
    active_email: access.user.email,
    requested_email: access.user.pendingEmail,
  });
  return inboxStatus(error ? null : data);
}

/** Admin sees everything; a profile owner sees only their own profile. */
export function dashboardAccessFor(user: NemuUser | null): DashboardAccess | null {
  if (!user) return null;
  const slug = user.ownerSlug;
  if (isAdminUser(user)) return { user, role: "admin" };
  return slug ? { user, role: "owner", slug } : null;
}

export async function requireDashboardAccess(): Promise<DashboardAccess> {
  const user = await getNemuUser();
  if (!user) redirect("/login");
  const access = dashboardAccessFor(user);
  if (!access) redirect("/login?denied=1");
  return access;
}

export async function requireAdminUser(): Promise<NemuUser> {
  const user = await getNemuUser();
  if (!user) redirect("/login");
  if (!isAdminUser(user)) redirect("/login?denied=1");
  return user;
}
