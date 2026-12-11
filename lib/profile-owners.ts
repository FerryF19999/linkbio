/**
 * Who may edit which public profile, read from the PROFILE_OWNERS environment
 * variable so that owners' emails never live in this public repository.
 *
 * Format: "slug=email,slug=email", for example "bosslekker=owner@example.com".
 * One email owns at most one profile; the first entry for an email wins.
 */
export function parseProfileOwners(value: string | undefined) {
  const owners = new Map<string, string>();
  for (const entry of (value ?? "").split(",")) {
    const [slug, email] = entry.split("=").map((part) => part?.trim().toLowerCase() ?? "");
    if (!slug || !email || !/^[a-z0-9_-]+$/.test(slug) || !email.includes("@")) continue;
    if (!owners.has(email)) owners.set(email, slug);
  }
  return owners;
}

/** The profile slug this email may edit, or null. */
export function ownedProfileSlug(email: string | null | undefined) {
  if (!email) return null;
  return parseProfileOwners(process.env.PROFILE_OWNERS).get(email.trim().toLowerCase()) ?? null;
}
