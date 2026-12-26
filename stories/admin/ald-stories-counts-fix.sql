-- Stories views fix (2026-12-26): Choose Admin showed Today/Month/Lifetime 0.
-- Run ONLY in separate Stories Supabase (fvwruafwbvocowxyyjqw), never newspaper.
-- Counts must read the table the ping writes: ald_stories_visitors
-- (plus ald_stories_live_visitors if that table was created by an earlier
-- counts SQL, merged distinct by day+hash so nobody double-counts).
create table if not exists public.ald_stories_visitors(
  day date not null,
  visitor_hash text not null check (visitor_hash ~ '^[0-9a-f]{64}$'),
  country text check (country is null or country ~ '^[A-Z]{2}$'),
  first_seen timestamptz not null default now(),
  primary key(day, visitor_hash)
);
create table if not exists public.ald_stories_live_visitors(
  day date not null,
  visitor_hash text not null,
  country text,
  primary key(day, visitor_hash)
);
alter table public.ald_stories_visitors enable row level security;
alter table public.ald_stories_live_visitors enable row level security;
revoke all on public.ald_stories_visitors from public, anon, authenticated;
revoke all on public.ald_stories_live_visitors from public, anon, authenticated;

create or replace function public.ald_stories_ping(p_hash text, p_country text default null)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare d date := (now() at time zone 'Asia/Riyadh')::date;
begin
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then raise exception 'bad hash'; end if;
  if p_country is not null and p_country !~ '^[A-Z]{2}$' then p_country := null; end if;
  insert into public.ald_stories_visitors(day,visitor_hash,country) values(d,p_hash,p_country)
  on conflict(day,visitor_hash) do update
    set country = coalesce(public.ald_stories_visitors.country, excluded.country);
  return jsonb_build_object('ok',true,'today',
    (select count(*) from (select day,visitor_hash from public.ald_stories_visitors
       union select day,visitor_hash from public.ald_stories_live_visitors) u where u.day=d));
end $$;

drop function if exists public.ald_admin_stories_counts(text);
create function public.ald_admin_stories_counts(pass text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare d date := (now() at time zone 'Asia/Riyadh')::date;
begin
  if not public.ald_stories_check_admin(pass) then
    return jsonb_build_object('today',0,'yesterday',0,'month',0,'total',0,'last7',0,'live',0);
  end if;
  return (
    with u as (
      select day,visitor_hash,country from public.ald_stories_visitors
      union
      select day,visitor_hash,country from public.ald_stories_live_visitors
    )
    select jsonb_build_object(
      'today',(select count(*) from u where day=d),
      'yesterday',(select count(*) from u where day=d-1),
      'month',(select count(*) from u where day>=date_trunc('month',d)::date),
      'total',(select count(*) from u),
      'last7',(select count(*) from u where day>=d-6),
      'live',(select count(*) from u where day=d),
      'countries_total',coalesce((select jsonb_agg(jsonb_build_object('country',country,'count',n) order by n desc, country)
        from (select coalesce(country,'??') country,count(*) n from u
              group by coalesce(country,'??')) x),'[]'::jsonb)
    )
  );
end $$;
revoke all on function public.ald_stories_ping(text,text) from public;
revoke all on function public.ald_admin_stories_counts(text) from public;
grant execute on function public.ald_stories_ping(text,text) to anon, authenticated;
grant execute on function public.ald_admin_stories_counts(text) to anon, authenticated;
