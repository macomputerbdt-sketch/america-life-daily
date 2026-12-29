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

create or replace function public.ald_stories_check_admin_raw(p_password text)
returns boolean language plpgsql security definer
set search_path = public, extensions as $$
declare ok boolean;
begin
  select (password_hash is not null
          and password_hash = crypt(coalesce(p_password,''), password_hash))
    into ok from public.stories_admin_config where id = 1;
  if not coalesce(ok,false) then perform pg_sleep(1); end if;
  return coalesce(ok,false);
end $$;
revoke all on function public.ald_stories_check_admin_raw(text)
  from public, anon, authenticated;

-- Reply gate: recipient read server-side, owner password raw check.
create or replace function public.ald_stories_contact_message(
  p_password text, p_id uuid)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare v_row public.stories_contact_messages;
begin
  if not public.ald_stories_check_admin_raw(p_password) then
    raise exception 'owner only';
  end if;
  select * into v_row from public.stories_contact_messages where id = p_id;
  if v_row.id is null then raise exception 'message not found'; end if;
  return jsonb_build_object('ok', true, 'sender_name', v_row.name,
    'sender_email', v_row.email, 'subject', v_row.subject);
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
