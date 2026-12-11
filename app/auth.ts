import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AuthServiceUnavailableError, isMissingAuthSession } from "@/lib/auth-errors";
import { ownedProfileSlug } from "@/lib/profile-owners";

export type NemuUser = {
  displayName: string;
  email: string;
  fullName: string | null;
};

// The admin email lives only in the deployment environment, never in this
// public repository. When ADMIN_EMAIL is unset nobody is treated as admin.
export function adminEmail() {
  return process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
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

    if (!user?.email) return null;
    const fullName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : null;

    return {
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

/** Admin sees everything; a profile owner sees only their own profile. */
export function dashboardAccessFor(user: NemuUser | null): DashboardAccess | null {
  if (!user) return null;
  const slug = ownedProfileSlug(user.email);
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
