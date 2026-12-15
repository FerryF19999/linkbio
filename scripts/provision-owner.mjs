// Creates (or resets the password of) the Supabase login for one profile owner.
// Usage: set OWNER_EMAIL and a temporary OWNER_INITIAL_PASSWORD in .env.local,
// then run `npm run owner:provision`. The owner changes the password from their
// dashboard. Remove OWNER_INITIAL_PASSWORD from .env.local afterwards.
import { createClient } from "@supabase/supabase-js";
import { parseProfileOwners } from "../lib/profile-owners.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = (process.env.OWNER_EMAIL ?? "").trim().toLowerCase();
const password = process.env.OWNER_INITIAL_PASSWORD;

if (!url || !serviceRoleKey) {
  throw new Error("Set SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY first.");
}
if (!email) throw new Error("Set OWNER_EMAIL to the owner's login email.");
if (!password || password.length < 8) {
  throw new Error("Set OWNER_INITIAL_PASSWORD to at least 8 characters.");
}
if (email === process.env.ADMIN_EMAIL?.trim().toLowerCase()) throw new Error("Use admin:provision for the admin.");
const owners = parseProfileOwners(process.env.PROFILE_OWNERS);

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

let existingUser;
for (let page = 1; page <= 20 && !existingUser; page += 1) {
  const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 100 });
  if (error) throw error;
  existingUser = data.users.find((user) => user.email?.toLowerCase() === email);
  if (data.users.length < 100) break;
}

// Never re-create access for a former address after the owner changed email.
const { data: bound, error: lookupError } = await supabase
  .from("profile_owners").select("user_id, public_id");
if (lookupError) throw lookupError;
const existingBinding = bound.find(row => row.user_id === existingUser?.id);
const slug = existingBinding?.public_id ?? owners.get(email);
if (!slug || ![...owners.values()].includes(slug)) throw new Error("No enabled owner profile.");
if (bound.some(row => row.public_id === slug && row.user_id !== existingUser?.id)) {
  throw new Error("Profile already bound. Use the current login email.");
}

let userId = existingUser?.id;
if (existingUser) {
  const { error } = await supabase.auth.admin.updateUserById(existingUser.id, { password, email_confirm: true });
  if (error) throw error;
} else {
  const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  userId = data.user.id;
}
if (!existingBinding) {
  const { error } = await supabase.from("profile_owners").insert({ user_id: userId, public_id: slug });
  if (error) throw error;
}
console.log(`Owner login ready for ${slug}.`);
