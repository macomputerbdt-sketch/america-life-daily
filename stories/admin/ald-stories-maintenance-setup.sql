-- Stories Version 9.91.71 LOCKED Maintenance mode (owner-only one-click
-- on/off in Stories Admin, visitor message, Admin always open).
-- Run ONCE in Supabase SQL Editor, STORIES project fvwruafwbvocowxyyjqw ONLY.
-- Never the newspaper project. No secrets here. Safe to re-run.
create table if not exists public.ald_stories_maintenance (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default false,
  message text not null default 'Stories is under maintenance right now. Please come back a little later. Thank you for your patience.',
  updated_at timestamptz not null default now()
);
alter table public.ald_stories_maintenance enable row level security;
revoke all on table public.ald_stories_maintenance from public, anon, authenticated;
insert into public.ald_stories_maintenance (id) values (1)
  on conflict (id) do nothing;

create or replace function public.ald_stories_maintenance_status()
returns json language sql security definer
set search_path = public, extensions as $$
  select coalesce((select json_build_object(
    'enabled', enabled, 'message', message)
    from public.ald_stories_maintenance where id = 1),
    json_build_object('enabled', false, 'message', ''));
$$;
grant execute on function public.ald_stories_maintenance_status() to anon, authenticated;

create or replace function public.ald_stories_maintenance_set(
  p_password text, p_enabled boolean, p_message text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.ald_stories_check_admin(p_password) then
    raise exception 'owner only';
  end if;
  insert into public.ald_stories_maintenance (id, enabled, message, updated_at)
  values (1, coalesce(p_enabled, false),
    coalesce(nullif(btrim(coalesce(p_message,'')),''),
      'Stories is under maintenance right now. Please come back a little later. Thank you for your patience.'),
    now())
  on conflict (id) do update set enabled = excluded.enabled,
    message = excluded.message, updated_at = now();
  return (select json_build_object('enabled', enabled, 'message', message)
          from public.ald_stories_maintenance where id = 1);
end $$;
grant execute on function public.ald_stories_maintenance_set(text,boolean,text)
  to anon, authenticated;
notify pgrst, 'reload schema';
