/**
 * Bootstrap addresses for provisioning. After binding, only the slug is
 * used as an enable/disable switch; email is never proof of ownership.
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

export function enabledOwnerSlug(slug: string | undefined, config = process.env.PROFILE_OWNERS) {
  if (!slug) return null;
  const enabled = new Set(parseProfileOwners(config).values());
  return enabled.has(slug) ? slug : null;
}
