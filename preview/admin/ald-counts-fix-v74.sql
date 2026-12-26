-- Version 74: real Choose Admin counts. Run ONLY in Newspaper Supabase
-- (rvbtvnmmztkggtbamxsh). Param name matches live DB/frontend: pass.
-- Wrong password raises (no fake zeros). Safe to re-run.
drop function if exists public.ald_admin_live_counts(text);
create function public.ald_admin_live_counts(pass text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare d date := (now() at time zone 'Asia/Riyadh')::date;
begin
  perform public.ald_check_admin(pass);
  return jsonb_build_object(
    'today',(select count(*) from public.ald_live_visitors where day=d),
    'today_views',(select count(*) from public.ald_live_visitors where day=d),
    'yesterday',(select count(*) from public.ald_live_visitors where day=d-1),
    'month',(select count(*) from public.ald_live_visitors where day>=date_trunc('month',d)::date),
    'month_views',(select count(*) from public.ald_live_visitors where day>=date_trunc('month',d)::date),
    'total',(select count(*) from public.ald_live_visitors),
    'total_views',(select count(*) from public.ald_live_visitors),
    'last7',(select count(*) from public.ald_live_visitors where day>=d-6),
    'countries_today',coalesce((select jsonb_agg(jsonb_build_object('country',country,'count',n) order by n desc, country) from (select coalesce(country,'??') country,count(*) n from public.ald_live_visitors where day=d group by coalesce(country,'??')) x),'[]'::jsonb),
    'countries_month',coalesce((select jsonb_agg(jsonb_build_object('country',country,'count',n) order by n desc, country) from (select coalesce(country,'??') country,count(*) n from public.ald_live_visitors where day>=date_trunc('month',d)::date group by coalesce(country,'??')) x),'[]'::jsonb),
    'countries_total',coalesce((select jsonb_agg(jsonb_build_object('country',country,'count',n) order by n desc, country) from (select coalesce(country,'??') country,count(*) n from public.ald_live_visitors group by coalesce(country,'??')) x),'[]'::jsonb),
    'unique_today',(select count(*) from public.ald_unique_clickers where day=d),
    'unique_month',(select count(*) from public.ald_unique_clickers where day>=date_trunc('month',d)::date),
    'unique_total',(select count(*) from public.ald_unique_clickers),
    'clicks_today',coalesce((select jsonb_object_agg(kind,clicks) from public.ald_click_counts where day=d),'{}'::jsonb),
    'clicks_total',coalesce((select jsonb_object_agg(kind,total) from (select kind,sum(clicks) total from public.ald_click_counts group by kind) x),'{}'::jsonb)
  );
end $$;
revoke all on function public.ald_admin_live_counts(text) from public;
grant execute on function public.ald_admin_live_counts(text) to anon, authenticated;
