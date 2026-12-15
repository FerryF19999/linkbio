-- The browser never sees Auth tokens. Only the server may check that Auth
-- consumed the NEW inbox link for this specific owner and current request.
create or replace function public.owner_email_status(
  owner_id uuid, profile_slug text, active_email text, requested_email text
)
returns text
language sql stable security definer set search_path = ''
as $$
  select case
    when u.email_change_sent_at is null or u.email_change_sent_at > now()
      or u.email_change_sent_at <= now() - interval '30 minutes' then 'expired'
    when u.email_change_confirm_status = 1 and u.email_change_token_new = ''
      and length(u.email_change_token_current) > 0 then 'verified'
    else 'pending'
  end
  from public.profile_owners o
  join auth.users u on u.id = o.user_id
  where u.id = owner_id and o.public_id = profile_slug
    and u.email = active_email and u.email_change = requested_email
    and u.email <> u.email_change and u.email_change <> ''
    and u.email_confirmed_at is not null and u.deleted_at is null
    and not u.is_sso_user and (u.banned_until is null or u.banned_until <= now());
$$;

revoke all on function public.owner_email_status(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.owner_email_status(uuid, text, text, text) to service_role;
