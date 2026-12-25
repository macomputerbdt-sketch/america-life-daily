-- America Life Daily: Admin one-click ALD Robot stop/start (Version 46.2)
-- Run ONCE in Supabase SQL Editor, project rvbtvnmmztkggtbamxsh, only when
-- Version 46.2 is approved live. No secrets here. Safe to re-run.
create table if not exists public.ald_robot_power(
  id int primary key,
  enabled boolean not null default true,
  changed_at timestamptz,
  changed_by text
);
insert into public.ald_robot_power(id,enabled) values(1,true)
on conflict(id) do nothing;
alter table public.ald_robot_power enable row level security;
revoke all on public.ald_robot_power from anon, authenticated;

create or replace function public.ald_robot_power_status(p_password text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
declare r public.ald_robot_power;
begin
  perform public.ald_check_reviewer(p_password);
  select * into r from public.ald_robot_power where id=1;
  return json_build_object('enabled', coalesce(r.enabled,true),
                           'changed_at', r.changed_at,
                           'changed_by', r.changed_by);
end $$;
grant execute on function public.ald_robot_power_status(text)
  to anon, authenticated;

create or replace function public.ald_robot_power_set(
  p_password text, p_enabled boolean)
returns json language plpgsql security definer
set search_path = public, extensions as $$
declare actor text;
begin
  perform public.ald_check_reviewer(p_password);
  actor := public.ald_actor_name(p_password);
  insert into public.ald_robot_power(id,enabled,changed_at,changed_by)
  values(1,p_enabled,now(),actor)
  on conflict(id) do update
    set enabled=excluded.enabled, changed_at=now(), changed_by=actor;
  return json_build_object('ok',true,'enabled',p_enabled,
                           'changed_by',actor);
end $$;
grant execute on function public.ald_robot_power_set(text,boolean)
  to anon, authenticated;

-- Robot script checks this every minute (token-gated).
create or replace function public.ald_robot_power_check(p_token text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_token(p_token);
  return json_build_object('enabled',
    coalesce((select enabled from public.ald_robot_power where id=1), true));
end $$;
grant execute on function public.ald_robot_power_check(text)
  to anon, authenticated;
notify pgrst, 'reload schema';
