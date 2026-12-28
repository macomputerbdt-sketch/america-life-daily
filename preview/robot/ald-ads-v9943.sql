-- America Life Daily Version 9.9.43 LOCKED Ads (owner-only).
-- Run ONCE in Supabase SQL Editor, NEWSPAPER project rvbtvnmmztkggtbamxsh.
-- No secrets here. Safe to re-run.
create table if not exists public.ald_ads (
  id uuid primary key default gen_random_uuid(),
  photo_data text not null,
  link_url text not null,
  label text not null default 'Advertisement',
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.ald_ads enable row level security;
revoke all on table public.ald_ads from public, anon, authenticated;

create or replace function public.ald_ads_public()
returns json language sql security definer
set search_path = public, extensions as $$
  select coalesce(json_agg(json_build_object(
    'id', id, 'photo_data', photo_data, 'link_url', link_url,
    'label', label, 'enabled', enabled) order by created_at desc), '[]'::json)
  from public.ald_ads where enabled = true;
$$;
grant execute on function public.ald_ads_public() to anon, authenticated;

create or replace function public.ald_admin_ads_list(p_owner_password text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_owner(p_owner_password);
  return (select coalesce(json_agg(json_build_object(
    'id', id, 'photo_data', photo_data, 'link_url', link_url,
    'label', label, 'enabled', enabled) order by created_at desc), '[]'::json)
  from public.ald_ads);
end $$;
grant execute on function public.ald_admin_ads_list(text) to anon, authenticated;

create or replace function public.ald_admin_ads_save(
  p_owner_password text, p_id text, p_photo_data text,
  p_link_url text, p_label text, p_enabled boolean)
returns json language plpgsql security definer
set search_path = public, extensions as $$
declare v_id uuid;
begin
  perform public.ald_check_owner(p_owner_password);
  if p_photo_data is null or char_length(p_photo_data) > 160000
     or p_photo_data !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' then
    raise exception 'invalid ad photo';
  end if;
  if coalesce(p_link_url,'') !~ '^https://[^[:space:]]+$'
     or char_length(p_link_url) > 500 then
    raise exception 'https link required';
  end if;
  if p_id is null or btrim(p_id) = '' then
    if (select count(*) from public.ald_ads) >= 5 then
      raise exception 'maximum 5 ads';
    end if;
    insert into public.ald_ads (photo_data, link_url, label, enabled)
    values (p_photo_data, btrim(p_link_url),
      coalesce(nullif(btrim(p_label),''), 'Advertisement'),
      coalesce(p_enabled, true))
    returning id into v_id;
  else
    update public.ald_ads set photo_data = p_photo_data,
      link_url = btrim(p_link_url),
      label = coalesce(nullif(btrim(p_label),''), 'Advertisement'),
      enabled = coalesce(p_enabled, true), updated_at = now()
    where id::text = p_id returning id into v_id;
    if v_id is null then raise exception 'ad not found'; end if;
  end if;
  return json_build_object('ok', true, 'id', v_id);
end $$;
grant execute on function public.ald_admin_ads_save(text,text,text,text,text,boolean)
  to anon, authenticated;

create or replace function public.ald_admin_ads_delete(
  p_owner_password text, p_id text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_owner(p_owner_password);
  delete from public.ald_ads where id::text = p_id;
  return json_build_object('ok', true);
end $$;
grant execute on function public.ald_admin_ads_delete(text,text)
  to anon, authenticated;
notify pgrst, 'reload schema';
