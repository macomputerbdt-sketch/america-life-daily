-- Stories Version 9.91.53 LOCKED Ads (owner-only, separate Stories Admin).
-- Run ONCE in Supabase SQL Editor, STORIES project fvwruafwbvocowxyyjqw ONLY.
-- Never the newspaper project. No secrets here. Safe to re-run.
-- Copied method from News Ads (ald_ads), data/Admin fully separate.
create table if not exists public.ald_stories_ads (
  id uuid primary key default gen_random_uuid(),
  photo_data text not null,
  link_url text not null,
  label text not null default 'Advertisement',
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.ald_stories_ads enable row level security;
revoke all on table public.ald_stories_ads from public, anon, authenticated;

create or replace function public.ald_stories_ads_public()
returns json language sql security definer
set search_path = public, extensions as $$
  select coalesce(json_agg(json_build_object(
    'id', id, 'photo_data', photo_data, 'link_url', link_url,
    'label', label, 'enabled', enabled) order by created_at desc), '[]'::json)
  from public.ald_stories_ads where enabled = true;
$$;
grant execute on function public.ald_stories_ads_public() to anon, authenticated;

create or replace function public.ald_stories_admin_ads_list(p_password text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.ald_stories_check_admin(p_password) then
    raise exception 'owner only';
  end if;
  return (select coalesce(json_agg(json_build_object(
    'id', id, 'photo_data', photo_data, 'link_url', link_url,
    'label', label, 'enabled', enabled) order by created_at desc), '[]'::json)
  from public.ald_stories_ads);
end $$;
grant execute on function public.ald_stories_admin_ads_list(text) to anon, authenticated;

create or replace function public.ald_stories_admin_ads_save(
  p_password text, p_id text, p_photo_data text,
  p_link_url text, p_label text, p_enabled boolean)
returns json language plpgsql security definer
set search_path = public, extensions as $$
declare v_id uuid;
begin
  if not public.ald_stories_check_admin(p_password) then
    raise exception 'owner only';
  end if;
  if p_photo_data is null or char_length(p_photo_data) > 160000
     or p_photo_data !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' then
    raise exception 'invalid ad photo';
  end if;
  if coalesce(p_link_url,'') !~ '^https://[^[:space:]]+$'
     or char_length(p_link_url) > 500 then
    raise exception 'https link required';
  end if;
  if p_id is null or btrim(p_id) = '' then
    if (select count(*) from public.ald_stories_ads) >= 5 then
      raise exception 'maximum 5 ads';
    end if;
    insert into public.ald_stories_ads (photo_data, link_url, label, enabled)
    values (p_photo_data, btrim(p_link_url),
      coalesce(nullif(btrim(p_label),''), 'Advertisement'),
      coalesce(p_enabled, true))
    returning id into v_id;
  else
    update public.ald_stories_ads set photo_data = p_photo_data,
      link_url = btrim(p_link_url),
      label = coalesce(nullif(btrim(p_label),''), 'Advertisement'),
      enabled = coalesce(p_enabled, true), updated_at = now()
    where id::text = p_id returning id into v_id;
    if v_id is null then raise exception 'ad not found'; end if;
  end if;
  return json_build_object('ok', true, 'id', v_id);
end $$;
grant execute on function public.ald_stories_admin_ads_save(text,text,text,text,text,boolean)
  to anon, authenticated;

create or replace function public.ald_stories_admin_ads_delete(
  p_password text, p_id text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.ald_stories_check_admin(p_password) then
    raise exception 'owner only';
  end if;
  delete from public.ald_stories_ads where id::text = p_id;
  return json_build_object('ok', true);
end $$;
grant execute on function public.ald_stories_admin_ads_delete(text,text)
  to anon, authenticated;
notify pgrst, 'reload schema';
