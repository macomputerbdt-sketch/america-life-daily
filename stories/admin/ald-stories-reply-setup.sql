-- Stories Version 9.91.58 LOCKED Messages reply like newspaper.
-- Run ONCE in Supabase SQL Editor, STORIES project fvwruafwbvocowxyyjqw ONLY.
-- Never the newspaper project. No secrets here. Safe to re-run.
-- Site-email reply (Resend free 100/day, account limit shared with
-- newspaper) via separate Edge Function ald-stories-reply-message;
-- recipient is read from the DB row server-side (no spam relay).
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
alter table public.stories_email_log enable row level security;
revoke all on table public.stories_email_log from public, anon, authenticated;

create or replace function public.ald_stories_contact_message(
  p_password text, p_id uuid)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare v_row public.stories_contact_messages;
begin
  if not public.ald_stories_check_admin(p_password) then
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
  if not public.ald_stories_check_admin(p_password) then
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
  if not public.ald_stories_check_admin(p_password) then
    raise exception 'owner only';
  end if;
  return jsonb_build_object('ok', true, 'sent_today', (
    select count(*) from public.stories_email_log
    where (sent_at at time zone 'Asia/Riyadh')::date
        = (now() at time zone 'Asia/Riyadh')::date));
end $$;
grant execute on function public.ald_stories_email_status(text)
  to anon, authenticated;

create or replace function public.ald_stories_mark_emailed(
  p_password text, p_email text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.ald_stories_check_admin(p_password) then
    raise exception 'owner only';
  end if;
  insert into public.stories_email_log (email)
  values (lower(trim(coalesce(p_email,''))));
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.ald_stories_mark_emailed(text,text)
  to anon, authenticated;
notify pgrst, 'reload schema';
