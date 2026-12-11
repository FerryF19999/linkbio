// Creates (or resets the password of) the Supabase login for one profile owner.
// Usage: set OWNER_EMAIL and a temporary OWNER_INITIAL_PASSWORD in .env.local,
// then run `npm run owner:provision`. The owner changes the password from their
// dashboard. Remove OWNER_INITIAL_PASSWORD from .env.local afterwards.
import { createClient } from "@supabase/supabase-js";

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
const owners = (process.env.PROFILE_OWNERS ?? "").toLowerCase();
if (!owners.split(",").some((entry) => entry.split("=")[1]?.trim() === email)) {
  console.warn(`Warning: ${email} is not listed in PROFILE_OWNERS, so it cannot open the dashboard yet.`);
}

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

if (existingUser) {
  const { error } = await supabase.auth.admin.updateUserById(existingUser.id, { password, email_confirm: true });
  if (error) throw error;
  console.log(`Reset the password for ${email}.`);
} else {
  const { error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  console.log(`Created the login for ${email}.`);
}
