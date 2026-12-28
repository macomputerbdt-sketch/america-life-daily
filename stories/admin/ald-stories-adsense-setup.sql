-- Stories Version 9.91.67 LOCKED AdSense code place (owner-only, Stories Admin Ads folder).
-- Run ONCE in Supabase SQL Editor, STORIES project fvwruafwbvocowxyyjqw ONLY.
-- Never the newspaper project. No secrets here. Safe to re-run.
-- Owner pastes AdSense code once in Admin; only the Google client (ca-pub-…)
-- and slot numbers are stored — raw pasted HTML/script is never stored or run.
-- Separate Stories data; newspaper untouched.
create table if not exists public.ald_stories_adsense (
  id int primary key default 1 check (id = 1),
  client text not null,
  slot text,
  enabled boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.ald_stories_adsense enable row level security;
revoke all on table public.ald_stories_adsense from public, anon, authenticated;

create or replace function public.ald_stories_adsense_public()
returns json language sql security definer
set search_path = public, extensions as $$
  select coalesce((select json_build_object(
    'client', client, 'slot', slot, 'enabled', enabled)
    from public.ald_stories_adsense where id = 1 and enabled = true),
    'null'::json);
$$;
grant execute on function public.ald_stories_adsense_public() to anon, authenticated;

create or replace function public.ald_stories_admin_adsense_get(p_password text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.ald_stories_check_admin(p_password) then
    raise exception 'owner only';
  end if;
  return coalesce((select json_build_object(
    'client', client, 'slot', slot, 'enabled', enabled)
    from public.ald_stories_adsense where id = 1), 'null'::json);
end $$;
grant execute on function public.ald_stories_admin_adsense_get(text) to anon, authenticated;

create or replace function public.ald_stories_admin_adsense_save(
  p_password text, p_client text, p_slot text, p_enabled boolean)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.ald_stories_check_admin(p_password) then
    raise exception 'owner only';
  end if;
  if coalesce(p_client,'') !~ '^ca-pub-[0-9]{10,20}$' then
    raise exception 'invalid AdSense client';
  end if;
  if p_slot is not null and btrim(p_slot) <> ''
     and btrim(p_slot) !~ '^[0-9]{5,20}$' then
    raise exception 'invalid AdSense slot';
  end if;
  insert into public.ald_stories_adsense (id, client, slot, enabled, updated_at)
  values (1, btrim(p_client), nullif(btrim(coalesce(p_slot,'')),''),
    coalesce(p_enabled, true), now())
  on conflict (id) do update set client = excluded.client,
    slot = excluded.slot, enabled = excluded.enabled, updated_at = now();
  return json_build_object('ok', true);
end $$;
grant execute on function public.ald_stories_admin_adsense_save(text,text,text,boolean)
  to anon, authenticated;

create or replace function public.ald_stories_admin_adsense_delete(p_password text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.ald_stories_check_admin(p_password) then
    raise exception 'owner only';
  end if;
  delete from public.ald_stories_adsense where id = 1;
  return json_build_object('ok', true);
end $$;
grant execute on function public.ald_stories_admin_adsense_delete(text)
  to anon, authenticated;
notify pgrst, 'reload schema';
