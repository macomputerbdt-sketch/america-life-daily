-- Version 65: add last7 (today + previous 6 Asia/Riyadh days) to the
-- Newspaper admin live counts. Run ONLY in the Newspaper Supabase project
-- (rvbtvnmmztkggtbamxsh). Based on visitor-country-setup.sql, unchanged
-- except the added 'last7' field. Safe to re-run.
create or replace function public.ald_admin_live_counts(p_password text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare d date := (now() at time zone 'Asia/Riyadh')::date;
begin
  perform public.ald_check_admin(p_password);
  return jsonb_build_object(
    'today',(select count(*) from public.ald_live_visitors where day=d),
    'today_views',(select count(*) from public.ald_live_visitors where day=d),
    'month_views',(select count(*) from public.ald_live_visitors where day>=date_trunc('month',d)::date),
    'total_views',(select count(*) from public.ald_live_visitors),
    'last7_views',(select count(*) from public.ald_live_visitors where day>=d-6),
    'yesterday',(select count(*) from public.ald_live_visitors where day=d-1),
    'last7',(select count(*) from public.ald_live_visitors where day>=d-6),
    'total',(select count(*) from public.ald_live_visitors),
    'month',(select count(*) from public.ald_live_visitors where day>=date_trunc('month',d)::date),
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
