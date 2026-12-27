-- America Life Daily Version 9.9.21: ALD STAFF secret publish option.
-- Run ONCE in Supabase SQL Editor, NEWSPAPER project rvbtvnmmztkggtbamxsh.
-- Daily Staff writing then needs NO GitHub push/Allow: the robot calls
-- this token-validated RPC (secret only in GitHub Secret ALD_REVIEW_TOKEN,
-- hash checked server-side by ald_check_token; never in code/chat/memory).
-- Only clear finder news reaches here (robot pre-checks corroboration,
-- duplicate/copy, sensitive/doubtful skip, credited photo + source).
-- Server re-validates everything; duplicate title/source is refused.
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
  if lower(p_story) !~ '(photo:|representative photo:).*wikimedia commons' then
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
notify pgrst, 'reload schema';
