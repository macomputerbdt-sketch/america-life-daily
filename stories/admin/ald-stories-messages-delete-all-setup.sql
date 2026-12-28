-- Stories 9.91.60 Messages Delete All + sender Gmail store.
-- Run ONCE in Stories Supabase fvwruafwbvocowxyyjqw ONLY. Safe re-run.
create table if not exists public.stories_contact_senders (
  email text primary key, name text,
  message_count int not null default 0,
  first_at timestamptz not null default now(),
  last_at timestamptz not null default now());
alter table public.stories_contact_senders enable row level security;
revoke all on table public.stories_contact_senders from public, anon, authenticated;
insert into public.stories_contact_senders(email,name,message_count,first_at,last_at)
select lower(trim(email)), max(name), count(*), min(created_at), max(created_at)
from public.stories_contact_messages group by lower(trim(email))
on conflict (email) do update set name=excluded.name,
  message_count=greatest(public.stories_contact_senders.message_count, excluded.message_count),
  last_at=greatest(public.stories_contact_senders.last_at, excluded.last_at);
create or replace function public.ald_stories_store_sender()
returns trigger language plpgsql security definer set search_path=public,extensions as $$
begin
  insert into public.stories_contact_senders(email,name,message_count,first_at,last_at)
  values(lower(trim(new.email)), new.name, 1, new.created_at, new.created_at)
  on conflict (email) do update set name=excluded.name,
    message_count=public.stories_contact_senders.message_count+1,
    last_at=excluded.last_at;
  return new;
end $$;
drop trigger if exists ald_stories_store_sender_trg on public.stories_contact_messages;
create trigger ald_stories_store_sender_trg after insert on public.stories_contact_messages
for each row execute function public.ald_stories_store_sender();
create or replace function public.ald_stories_contact_senders(p_password text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
begin
  if not public.ald_stories_check_admin(p_password) then
    return jsonb_build_object('ok',false,'error','owner only'); end if;
  return jsonb_build_object('ok',true,'senders',coalesce((
    select jsonb_agg(to_jsonb(x) order by x.last_at desc)
    from (select email,name,message_count,first_at,last_at
          from public.stories_contact_senders order by last_at desc limit 500) x),'[]'::jsonb));
end $$;
create or replace function public.ald_stories_contact_delete_all(p_password text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare n int;
begin
  if not public.ald_stories_check_admin(p_password) then
    return jsonb_build_object('ok',false,'error','owner only'); end if;
  insert into public.stories_contact_senders(email,name,message_count,first_at,last_at)
  select lower(trim(email)), max(name), count(*), min(created_at), max(created_at)
  from public.stories_contact_messages group by lower(trim(email))
  on conflict (email) do update set name=excluded.name,
    last_at=greatest(public.stories_contact_senders.last_at, excluded.last_at);
  delete from public.stories_contact_messages;
  get diagnostics n=row_count;
  return jsonb_build_object('ok',true,'deleted',n);
end $$;
grant execute on function public.ald_stories_contact_senders(text) to anon;
grant execute on function public.ald_stories_contact_delete_all(text) to anon;
notify pgrst,'reload schema';
