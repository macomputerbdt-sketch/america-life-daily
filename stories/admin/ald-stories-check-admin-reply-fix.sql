-- Stories check_admin / site-email reply fix (2026-12-30).
-- Run ONCE in Supabase SQL Editor, STORIES project
-- fvwruafwbvocowxyyjqw ONLY. NEVER the newspaper project.
-- No secrets here. Safe to re-run.
--
-- Why: Admin login + Messages list work from the browser, but the
-- Edge Function ald-stories-reply-message calls
-- ald_stories_contact_message from Supabase's server IP. The live
-- ald_stories_check_admin also enforces the login IP/device guard,
-- so a correct owner password can still return 'owner only' when
-- the call comes from the Edge Function IP (never trusted, and
-- possibly blocked). Verified live 2026-12-30: ald_stories_check_admin
-- (p_password) exists, ald_stories_check_admin_raw does not.
--
-- Fix: add the raw bcrypt owner check (same as
-- stories-login-guard-setup.sql) and use ONLY it inside the reply
-- RPCs. Login guard itself is NOT touched: ald_stories_check_admin
-- keeps enforcing block/trust for login and every other Admin RPC.
-- Raw check is revoked from anon/authenticated; it is only reached
-- inside security-definer RPCs, bcrypt + 1s sleep on wrong password.
-- Also adds the 5-argument ald_stories_mark_emailed overload the
-- deployed function calls (p_subject/p_emails/p_is_test/p_email);
-- the 2-argument version stays for the fixed function source.

create extension if not exists pgcrypto with schema extensions;

-- ACTUAL admin table/columns (fixed 2026-12-30): do NOT assume
-- stories_admin_config.password_hash. The live Stories admin row may
-- use the newspaper-copied shape admin_config.pass_hash (or the
-- stories shape). Inspect information_schema and build the raw
-- check against the table+hash column that ACTUALLY exists, with a
-- non-null hash. Fails loudly if none exists instead of silently
-- returning 'owner only' at reply time.
do $fix$
declare
  v_table text; v_col text; v_where text; v_cand record; v_has boolean;
begin
  for v_cand in
  select c.table_name, c.column_name
  from information_schema.columns c
  where c.table_schema = 'public'
    and (c.table_name, c.column_name) in (
      ('stories_admin_config','password_hash'),
      ('stories_admin_config','pass_hash'),
      ('admin_config','pass_hash'),
      ('admin_config','password_hash'),
      ('ald_stories_admin_config','password_hash'),
      ('ald_stories_admin_config','pass_hash'),
      ('ald_admin_config','pass_hash'),
      ('ald_admin_config','password_hash'))
  order by case c.table_name
             when 'stories_admin_config' then 1
             when 'admin_config' then 2
             when 'ald_stories_admin_config' then 3
             else 4 end,
           case c.column_name when 'password_hash' then 1 else 2 end
  loop
    execute format('select exists (select 1 from public.%I where %I is not null)',
                   v_cand.table_name, v_cand.column_name) into v_has;
    if v_has then
      v_table := v_cand.table_name; v_col := v_cand.column_name; exit;
    end if;
  end loop;
  if v_table is null then
    raise exception 'No admin config table found (checked stories_admin_config/admin_config password_hash/pass_hash)';
  end if;
  v_where := case when exists (
      select 1 from information_schema.columns
      where table_schema='public' and table_name=v_table
        and column_name='id')
    then 'where id = 1' else '' end;
  execute format($fn$
    create or replace function public.ald_stories_check_admin_raw(p_password text)
    returns boolean language plpgsql security definer
    set search_path = public, extensions as $body$
    declare ok boolean;
    begin
      select (%I is not null
              and %I = crypt(coalesce(p_password,''), %I))
        into ok from public.%I %s;
      if not coalesce(ok,false) then perform pg_sleep(1); end if;
      return coalesce(ok,false);
    end $body$;
  $fn$, v_col, v_col, v_col, v_table, v_where);
  raise notice 'ald_stories_check_admin_raw uses public.%.%', v_table, v_col;
end $fix$;
revoke all on function public.ald_stories_check_admin_raw(text)
  from public, anon, authenticated;

-- Contact/email columns the reply RPCs use: create/add if the
-- reply-setup SQL never ran, so this one file is self-contained.
create table if not exists public.stories_contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text, email text, subject text, message text
);
alter table public.stories_contact_messages
  add column if not exists status text not null default 'new',
  add column if not exists reply_subject text,
  add column if not exists reply_message text,
  add column if not exists replied_at timestamptz;
create table if not exists public.stories_email_log (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  sent_at timestamptz not null default now()
);
alter table public.stories_email_log
  add column if not exists email text,
  add column if not exists sent_at timestamptz not null default now();
alter table public.stories_email_log enable row level security;
revoke all on table public.stories_email_log from public, anon, authenticated;

-- Reply gate: recipient read server-side, owner password raw check.
create or replace function public.ald_stories_contact_message(
  p_password text, p_id uuid)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare v_row record; v_json jsonb;
begin
  if not public.ald_stories_check_admin_raw(p_password) then
    raise exception 'owner only';
  end if;
  select * into v_row from public.stories_contact_messages where id = p_id;
  if not found then raise exception 'message not found'; end if;
  v_json := to_jsonb(v_row);
  return jsonb_build_object('ok', true,
    'sender_name', coalesce(v_json->>'name', v_json->>'sender_name'),
    'sender_email', coalesce(v_json->>'email', v_json->>'sender_email'),
    'subject', v_json->>'subject');
end $$;
grant execute on function public.ald_stories_contact_message(text,uuid)
  to anon, authenticated;

create or replace function public.ald_stories_contact_mark_replied(
  p_password text, p_id uuid, p_reply_subject text, p_reply_message text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.ald_stories_check_admin_raw(p_password) then
    raise exception 'owner only';
  end if;
  update public.stories_contact_messages set status = 'replied',
    reply_subject = left(coalesce(p_reply_subject,''),200),
    reply_message = left(coalesce(p_reply_message,''),5000),
    replied_at = now()
  where id = p_id;
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.ald_stories_contact_mark_replied(text,uuid,text,text)
  to anon, authenticated;

create or replace function public.ald_stories_email_status(p_password text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.ald_stories_check_admin_raw(p_password) then
    raise exception 'owner only';
  end if;
  return jsonb_build_object('ok', true, 'sent_today', (
    select count(*) from public.stories_email_log
    where (sent_at at time zone 'Asia/Riyadh')::date
        = (now() at time zone 'Asia/Riyadh')::date));
end $$;
grant execute on function public.ald_stories_email_status(text)
  to anon, authenticated;

-- 2-argument log (fixed function source calls this).
create or replace function public.ald_stories_mark_emailed(
  p_password text, p_email text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.ald_stories_check_admin_raw(p_password) then
    raise exception 'owner only';
  end if;
  insert into public.stories_email_log (email)
  values (lower(trim(coalesce(p_email,''))));
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.ald_stories_mark_emailed(text,text)
  to anon, authenticated;

-- 5-argument overload (already-deployed function calls this shape,
-- copied from newspaper; without it the daily log silently failed).
create or replace function public.ald_stories_mark_emailed(
  p_password text, p_subject text, p_emails text[],
  p_is_test boolean, p_email text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.ald_stories_check_admin_raw(p_password) then
    raise exception 'owner only';
  end if;
  insert into public.stories_email_log (email)
  values (lower(trim(coalesce(p_email,
    case when p_emails is not null and array_length(p_emails,1) >= 1
         then p_emails[1] else '' end))));
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.ald_stories_mark_emailed(text,text,text[],boolean,text)
  to anon, authenticated;

notify pgrst, 'reload schema';

-- Verify (result rows should list all five functions):
select p.proname,
       pg_get_function_identity_arguments(p.oid) as args
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('ald_stories_check_admin',
                    'ald_stories_check_admin_raw',
                    'ald_stories_contact_message',
                    'ald_stories_contact_mark_replied',
                    'ald_stories_email_status',
                    'ald_stories_mark_emailed')
order by p.proname, args;
