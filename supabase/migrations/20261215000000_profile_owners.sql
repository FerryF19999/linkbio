-- The login address can change. Only the account ID grants access to a page.
create table if not exists public.profile_owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  public_id text not null unique check (public_id ~ '^[a-z0-9_-]{1,96}$')
);

alter table public.profile_owners enable row level security;
revoke all on table public.profile_owners from public, anon, authenticated, service_role;
grant select, insert on table public.profile_owners to service_role;

-- Used only by the server for the login and password-recovery allowlist.
-- Read the confirmed address from Auth, never a pending or cached address.
create or replace function public.profile_owner_for_login(login_email text)
returns table (user_id uuid, public_id text)
language sql stable security definer set search_path = ''
as $$
  select o.user_id, o.public_id
  from public.profile_owners o
  join auth.users u on u.id = o.user_id
  where u.email = lower(trim(login_email)) and u.email_confirmed_at is not null
    and u.deleted_at is null and not u.is_sso_user;
$$;

revoke all on function public.profile_owner_for_login(text) from public, anon, authenticated;
grant execute on function public.profile_owner_for_login(text) to service_role;
