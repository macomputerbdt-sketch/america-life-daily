-- America Life Daily Version 9.9.41 LOCKED own-picture photo credit presets.
-- Run ONCE in Supabase SQL Editor, NEWSPAPER project rvbtvnmmztkggtbamxsh.
-- Allows exact credit: Representative photo: America Life Daily.
-- No secrets here. Safe to re-run.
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
  if coalesce(p_credit,'') !~ '^(Photo|Representative photo): .+ / Wikimedia Commons \((Public domain|CC0|CC BY(-SA)? [0-9.]+)\)\.$'
     and coalesce(p_credit,'') not in ('Representative photo: America Life Daily.','Photo: America Life Daily.','Illustration: America Life Daily.','Representative illustration: America Life Daily.') then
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

create or replace function public.ald_robot_publish(
  p_token text, p_title text, p_category text, p_story text,
  p_source_url text, p_photo_data text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
declare v_id uuid;
begin
  perform public.ald_check_token(p_token);
  if p_category not in ('top-headlines','money-benefits','jobs-immigration',
      'weather-health','consumer-alerts','world','others') then
    raise exception 'unknown category';
  end if;
  if char_length(btrim(coalesce(p_title,''))) not between 5 and 160 then
    raise exception 'title length';
  end if;
  if char_length(btrim(coalesce(p_story,''))) not between 30 and 6000 then
    raise exception 'story length';
  end if;
  if coalesce(p_source_url,'') !~ '^https://[^[:space:]]+$'
     or char_length(p_source_url) > 500 then
    raise exception 'source link required';
  end if;
  if coalesce(p_photo_data,'') !~
       '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$'
     or char_length(p_photo_data) > 450000 then
    raise exception 'credited photo required';
  end if;
  if lower(p_story) !~ '(photo:|representative photo:).*wikimedia commons'
     and position('Representative photo: America Life Daily.' in p_story) = 0
     and position('Photo: America Life Daily.' in p_story) = 0
     and position('Illustration: America Life Daily.' in p_story) = 0
     and position('Representative illustration: America Life Daily.' in p_story) = 0 then
    raise exception 'photo credit required';
  end if;
  if exists (select 1 from public.news_submissions
             where status in ('pending','hold','approved')
               and (lower(btrim(title)) = lower(btrim(p_title))
                    or source_url = p_source_url)) then
    raise exception 'duplicate';
  end if;
  insert into public.news_submissions
    (title, category, story, name, email, source_url, photo_data,
     status, approved_at, decided_by)
  values (btrim(p_title), p_category, btrim(p_story), 'ALD STAFF',
          'deleted@deleted.invalid', p_source_url, p_photo_data,
          'approved', now(), 'ALD STAFF')
  returning id into v_id;
  return json_build_object('ok', true, 'id', v_id, 'approved', true,
                           'decided_by', 'ALD STAFF');
end $$;
revoke all on function public.ald_robot_publish(text,text,text,text,text,text)
  from public;
grant execute on function public.ald_robot_publish(text,text,text,text,text,text)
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
  if btrim(coalesce(p_credit,'')) = '' or char_length(p_credit) > 220 then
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

create or replace function public.ald_robot_fix_photo(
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
  if coalesce(p_credit,'') !~ '^(Photo|Representative photo): .+ / Wikimedia Commons \((Public domain|CC0|CC BY(-SA)? [0-9.]+)\)\.$'
     and coalesce(p_credit,'') not in ('Representative photo: America Life Daily.','Photo: America Life Daily.','Illustration: America Life Daily.','Representative illustration: America Life Daily.') then
    raise exception 'invalid photo credit';
  end if;
  select * into r from public.news_submissions
   where id::text = p_id and status = 'approved';
  if not found then raise exception 'approved submission not found'; end if;
  update public.news_submissions
     set photo_data = p_photo_data,
         story = regexp_replace(
           regexp_replace(story,
             '(Photo|Representative photo|Illustration|Representative illustration): ([^.]*/ Wikimedia Commons \([^)]*\)|America Life Daily)\.',
             p_credit),
           '\s+', ' ', 'g')
   where id = r.id;
  return json_build_object('ok', true, 'id', p_id, 'photo_fixed', true);
end $$;
grant execute on function public.ald_robot_fix_photo(text,text,text,text)
  to anon, authenticated;
notify pgrst, 'reload schema';
