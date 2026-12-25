-- America Life Daily: Admin site maintenance on/off (Version 49)
-- Run ONCE in Supabase SQL Editor, project rvbtvnmmztkggtbamxsh, only when
-- Version 49 is approved live. No secrets here. Safe to re-run.
create table if not exists public.ald_maintenance(
  id int primary key,
  enabled boolean not null default false,
  changed_at timestamptz,
  changed_by text
);
insert into public.ald_maintenance(id,enabled) values(1,false)
on conflict(id) do nothing;
alter table public.ald_maintenance enable row level security;
revoke all on public.ald_maintenance from anon, authenticated;

-- Public status: readers only learn on/off, nothing else.
create or replace function public.ald_maintenance_status()
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  return json_build_object('enabled',
    coalesce((select enabled from public.ald_maintenance where id=1), false));
end $$;
grant execute on function public.ald_maintenance_status()
  to anon, authenticated;

-- Admin toggle (reviewer password, actor recorded).
create or replace function public.ald_maintenance_set(
  p_password text, p_enabled boolean)
returns json language plpgsql security definer
set search_path = public, extensions as $$
declare actor text;
begin
  perform public.ald_check_reviewer(p_password);
  actor := public.ald_actor_name(p_password);
  insert into public.ald_maintenance(id,enabled,changed_at,changed_by)
  values(1,p_enabled,now(),actor)
  on conflict(id) do update
    set enabled=excluded.enabled, changed_at=now(), changed_by=actor;
  return json_build_object('ok',true,'enabled',p_enabled,
                           'changed_by',actor);
end $$;
grant execute on function public.ald_maintenance_set(text,boolean)
  to anon, authenticated;
notify pgrst, 'reload schema';
