-- America Life Daily: ALD Robot all-day finder (Version 45)
-- Run ONCE in Supabase SQL Editor, project rvbtvnmmztkggtbamxsh, only when
-- Version 45 is approved live. No secrets here. Safe to re-run.
-- The finder now searches all day with no time limit, so its duplicate
-- check must also see stories already in Hold (and Rejected): otherwise a
-- held story would be uploaded again on the next run. This replaces
-- ald_robot_learning_data to include status='hold' rows (token-gated,
-- no email/name/photo data). Learning code ignores hold rows for training.
create or replace function public.ald_robot_learning_data(p_token text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_token(p_token);
  return (select coalesce(json_agg(row_to_json(t)), '[]'::json)
    from (select id, title, left(story, 3000) as story, source_url,
                 status, decided_by, reject_note,
                 (photo_data is not null) as has_photo,
                 case when photo_data is null then null
                      else md5(photo_data) end as photo_hash,
                 created_at, approved_at, rejected_at
          from public.news_submissions
          where status in ('approved','rejected','hold')
          order by coalesce(approved_at, rejected_at, held_at, created_at) desc
          limit 500) t);
end $$;
grant execute on function public.ald_robot_learning_data(text)
  to anon, authenticated;
notify pgrst, 'reload schema';
