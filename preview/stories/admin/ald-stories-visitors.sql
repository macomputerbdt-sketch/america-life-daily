-- Stories visitor counter — SEPARATE from News visitors (ald_live_visitors).
-- Same anonymous method as News: SHA-256 hash of a random browser id, once
-- per Asia/Riyadh day, country only. No name/email/IP/city stored.
-- Run once ONLY in the separate Stories Supabase project
-- (fvwruafwbvocowxyyjqw), after stories-supabase-setup.sql there
-- (which creates ald_stories_check_admin + Stories admin password).
-- NEVER run in the newspaper project (rvbtvnmmztkggtbamxsh).
create table if not exists public.ald_stories_visitors(
  day date not null,
  visitor_hash text not null check (visitor_hash ~ '^[0-9a-f]{64}$'),
  country text check (country is null or country ~ '^[A-Z]{2}$'),
  first_seen timestamptz not null default now(),
  primary key(day, visitor_hash)
);
alter table public.ald_stories_visitors enable row level security;
revoke all on public.ald_stories_visitors from public, anon, authenticated;

create or replace function public.ald_stories_ping(p_hash text, p_country text default null)
returns jsonb language plpgsql security definer set search_path=public as $$
declare d date := (now() at time zone 'Asia/Riyadh')::date;
begin
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then raise exception 'bad hash'; end if;
  if p_country is not null and p_country !~ '^[A-Z]{2}$' then p_country := null; end if;
  insert into public.ald_stories_visitors(day,visitor_hash,country) values(d,p_hash,p_country)
  on conflict(day,visitor_hash) do update
    set country = coalesce(public.ald_stories_visitors.country, excluded.country);
  return jsonb_build_object('ok',true,'today',(select count(*) from public.ald_stories_visitors where day=d));
end $$;

create or replace function public.ald_admin_stories_counts(p_password text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare d date := (now() at time zone 'Asia/Riyadh')::date;
begin
  if not public.ald_stories_check_admin(p_password) then
    return jsonb_build_object('ok',false,'error','wrong password');
  end if;
  return jsonb_build_object(
    'today',(select count(*) from public.ald_stories_visitors where day=d),
    'yesterday',(select count(*) from public.ald_stories_visitors where day=d-1),
    'last7',(select count(*) from public.ald_stories_visitors where day>=d-6),
    'month',(select count(*) from public.ald_stories_visitors where day>=date_trunc('month',d)::date),
    'total',(select count(*) from public.ald_stories_visitors),
    'countries_total',coalesce((select jsonb_agg(jsonb_build_object('country',country,'count',n) order by n desc, country)
      from (select coalesce(country,'??') country,count(*) n from public.ald_stories_visitors
            group by coalesce(country,'??')) x),'[]'::jsonb)
  );
end $$;
revoke all on function public.ald_stories_ping(text,text) from public;
revoke all on function public.ald_admin_stories_counts(text) from public;
grant execute on function public.ald_stories_ping(text,text) to anon, authenticated;
grant execute on function public.ald_admin_stories_counts(text) to anon, authenticated;
