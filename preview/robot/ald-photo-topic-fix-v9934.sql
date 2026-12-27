-- America Life Daily Version 9.9.34 LOCKED photo-topic fix.
-- Run ONCE in Supabase SQL Editor, project rvbtvnmmztkggtbamxsh.
-- Robot replaces a mismatched photo on an APPROVED story only;
-- status/date/byline/source never change. No secrets here.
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
  if coalesce(p_credit,'') !~ '^(Photo|Representative photo): .+ / Wikimedia Commons \((Public domain|CC0|CC BY(-SA)? [0-9.]+)\)\.$' then
    raise exception 'invalid photo credit';
  end if;
  select * into r from public.news_submissions
   where id::text = p_id and status = 'approved';
  if not found then raise exception 'approved submission not found'; end if;
  update public.news_submissions
     set photo_data = p_photo_data,
         story = regexp_replace(
           regexp_replace(story,
             '(Photo|Representative photo): [^.]*/ Wikimedia Commons \([^)]*\)\.',
             p_credit),
           '\s+', ' ', 'g')
   where id = r.id;
  return json_build_object('ok', true, 'id', p_id, 'photo_fixed', true);
end $$;
grant execute on function public.ald_robot_fix_photo(text,text,text,text)
  to anon, authenticated;
notify pgrst, 'reload schema';
