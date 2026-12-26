-- News Admin Share Log (Version 9.9.7, Tanvir 2026-12-27) — run ONCE in
-- newspaper Supabase (america-life-daily, ref rvbtvnmmztkggtbamxsh).
-- NEVER Stories project. Hourly ALD STAFF safe share logs shared/skipped;
-- Admin Share Log owner-only (ald_check_admin = owner password);
-- owner deletes ALL share log in one click. Logs only, never news.
create table if not exists public.news_share_log(
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  place text not null default '',
  story_url text not null default '',
  status text not null default 'skipped' check (status in ('shared','skipped')),
  note text not null default '');
alter table public.news_share_log enable row level security;
create index if not exists news_share_log_created_idx
  on public.news_share_log(created_at desc);

create or replace function public.ald_share_last()
returns jsonb language sql security definer
set search_path = public, extensions as $$
  select jsonb_build_object(
    'last_entry',(select max(created_at) from public.news_share_log),
    'pingomatic',(select max(created_at) from public.news_share_log
      where place='pingomatic' and status='shared'),
    'wayback',(select max(created_at) from public.news_share_log
      where place='wayback' and status='shared'));
$$;

create or replace function public.ald_share_add(
  p_place text, p_story_url text, p_status text, p_note text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare n int;
begin
  if coalesce(p_status,'') not in ('shared','skipped') then
    return jsonb_build_object('ok',false,'error','Bad status.'); end if;
  if coalesce(p_place,'') not in ('pingomatic','wayback','none') then
    return jsonb_build_object('ok',false,'error','Place not allowed.'); end if;
  select count(*) into n from public.news_share_log
    where created_at > now() - interval '1 hour';
  if n >= 4 then
    return jsonb_build_object('ok',false,'error','Too many entries this hour.'); end if;
  insert into public.news_share_log(place, story_url, status, note)
  values (p_place, left(coalesce(p_story_url,''),500), p_status,
          left(coalesce(p_note,''),500));
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.ald_share_list(p_password text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_admin(p_password);
  return jsonb_build_object('ok',true,
    'total',(select count(*) from public.news_share_log),
    'shared_today',(select count(*) from public.news_share_log
      where status='shared'
        and (created_at at time zone 'Asia/Riyadh')::date
            = (now() at time zone 'Asia/Riyadh')::date),
    'shared_month',(select count(*) from public.news_share_log
      where status='shared'
        and date_trunc('month', created_at at time zone 'Asia/Riyadh')
            = date_trunc('month', now() at time zone 'Asia/Riyadh')),
    'shared_lifetime',(select count(*) from public.news_share_log
      where status='shared'),
    'skipped',(select count(*) from public.news_share_log
      where status='skipped'),
    'items',coalesce((select jsonb_agg(x) from (
       select id, created_at, place, story_url, status, note
       from public.news_share_log order by created_at desc limit 500) x),
       '[]'::jsonb));
end $$;

create or replace function public.ald_share_delete_all(p_password text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare n int;
begin
  perform public.ald_check_admin(p_password);
  delete from public.news_share_log;
  get diagnostics n = row_count;
  return jsonb_build_object('ok',true,'deleted',n);
end $$;

grant execute on function public.ald_share_last() to anon;
grant execute on function public.ald_share_add(text,text,text,text) to anon;
grant execute on function public.ald_share_list(text) to anon;
grant execute on function public.ald_share_delete_all(text) to anon;
