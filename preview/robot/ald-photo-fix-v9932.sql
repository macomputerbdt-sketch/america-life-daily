-- America Life Daily Version 9.9.32 LOCKED simple photo fix.
-- Run ONCE in Supabase SQL Editor, project rvbtvnmmztkggtbamxsh.
-- No secrets here. Safe to re-run.
-- Robot: replace uncredited/unsafe photo + approve clear news.
-- Admin: owner/review admin Replace Photo on Waiting/Hold/
-- Rejected/Published, save only (Approve/Restore stays separate).

create or replace function public.ald_robot_replace_photo_approve(
  p_token text, p_id text, p_photo_data text, p_credit text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
declare r record;
begin
  perform public.ald_check_token(p_token);
  if p_photo_data is null or char_length(p_photo_data) > 160000
     or p_photo_data !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' then
    raise exception 'invalid photo';
  end if;
  if coalesce(p_credit,'') !~ '^(Photo|Representative photo): .+ / Wikimedia Commons \((Public domain|CC0|CC BY(-SA)? [0-9.]+)\)\.$' then
    raise exception 'invalid photo credit';
  end if;
  select * into r from public.news_submissions
   where id::text = p_id and status in ('pending','hold','rejected');
  if not found then raise exception 'submission not found'; end if;
  insert into public.ald_submitter_contacts
    (submission_id, name, email, title, created_at)
  select id, name, email, title, created_at
    from public.news_submissions
   where id = r.id and email <> 'deleted@deleted.invalid'
  on conflict (submission_id) do nothing;
  update public.news_submissions
     set photo_data = p_photo_data,
         story = case when position(p_credit in story) > 0 then story
                      else rtrim(story) || ' ' || p_credit end,
         status = 'approved',
         approved_at = coalesce(approved_at, now()),
         rejected_at = null, reject_note = null, hold_reason = null,
         decided_by = 'ALD STAFF', email = 'deleted@deleted.invalid'
   where id = r.id;
  return json_build_object('ok', true, 'id', p_id, 'approved', true,
                           'decided_by', 'ALD STAFF');
end $$;
grant execute on function public.ald_robot_replace_photo_approve(text,text,text,text)
  to anon, authenticated;

create or replace function public.ald_admin_replace_photo(
  p_password text, p_owner_password text, p_id text,
  p_photo_data text, p_credit text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
declare r record;
begin
  perform public.ald_check_reviewer(p_password);
  if p_photo_data is null or char_length(p_photo_data) > 160000
     or p_photo_data !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' then
    raise exception 'invalid photo';
  end if;
  if btrim(coalesce(p_credit,'')) = ''
     or char_length(p_credit) > 220 then
    raise exception 'photo credit required';
  end if;
  select * into r from public.news_submissions where id::text = p_id
     and status in ('pending','hold','rejected','approved');
  if not found then raise exception 'submission not found'; end if;
  if r.status = 'rejected' then
    perform public.ald_check_owner(p_owner_password);
  end if;
  update public.news_submissions
     set photo_data = p_photo_data,
         story = case when position(btrim(p_credit) in story) > 0 then story
                      else rtrim(story) || ' ' || btrim(p_credit) end
   where id = r.id;
  return json_build_object('ok', true, 'id', p_id, 'status', r.status);
end $$;
grant execute on function public.ald_admin_replace_photo(text,text,text,text,text)
  to anon, authenticated;

notify pgrst, 'reload schema';
