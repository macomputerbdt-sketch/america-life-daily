-- Version 74: real Stories Choose Admin counts. Run ONLY in Stories
-- Supabase (fvwruafwbvocowxyyjqw), never newspaper. Param: pass.
drop function if exists public.ald_admin_stories_counts(text);
create function public.ald_admin_stories_counts(pass text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare d date := (now() at time zone 'Asia/Riyadh')::date;
begin
  if not public.ald_stories_check_admin(pass) then
    raise exception 'wrong password';
  end if;
  return jsonb_build_object(
    'today',(select count(*) from public.ald_stories_visitors where day=d),
    'yesterday',(select count(*) from public.ald_stories_visitors where day=d-1),
    'month',(select count(*) from public.ald_stories_visitors where day>=date_trunc('month',d)::date),
    'total',(select count(*) from public.ald_stories_visitors),
    'last7',(select count(*) from public.ald_stories_visitors where day>=d-6),
    'countries_total',coalesce((select jsonb_agg(jsonb_build_object('country',country,'count',n) order by n desc, country)
      from (select coalesce(country,'??') country,count(*) n from public.ald_stories_visitors
            group by coalesce(country,'??')) x),'[]'::jsonb)
  );
end $$;
revoke all on function public.ald_admin_stories_counts(text) from public;
grant execute on function public.ald_admin_stories_counts(text) to anon, authenticated;
