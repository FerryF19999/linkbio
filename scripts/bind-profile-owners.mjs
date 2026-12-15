// One-time, fail-closed import of existing verified owners. Never reassign a
// page or restore a previous email after its owner changes the login address.
import postgres from "postgres";
import { parseProfileOwners } from "../lib/profile-owners.ts";

const owners = parseProfileOwners(process.env.PROFILE_OWNERS);
const databaseUrl = process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_URL;
if (!databaseUrl || !owners.size) throw new Error("Database URL and PROFILE_OWNERS required.");
if (new Set(owners.values()).size !== owners.size) throw new Error("Use one owner per profile.");

const sql = postgres(databaseUrl, { max: 1, ssl: "require", prepare: false });
try {
  await sql.begin(async (tx) => {
    await tx`lock table public.profile_owners in share row exclusive mode`;
    for (const [email, slug] of owners) {
      if (email === process.env.ADMIN_EMAIL?.trim().toLowerCase()) throw new Error("Admin is not an owner.");
      const [existing] = await tx`select 1 from public.profile_owners where public_id = ${slug}`;
      if (existing) continue;
      const rows = await tx`
        insert into public.profile_owners(user_id, public_id)
        select id, ${slug} from auth.users where email = ${email}
          and email_confirmed_at is not null and deleted_at is null and not is_sso_user
        returning public_id`;
      if (rows.length !== 1) throw new Error(`Expected one confirmed account for ${slug}.`);
    }
  });
  console.log("Owner bindings ready.");
} finally {
  await sql.end();
}
