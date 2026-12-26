-- America Life Daily Version 75: robot rechecks source-blocked Hold news
-- with normal mobile browser names and updates the hold reason.
-- Run ONCE in Supabase SQL Editor, project rvbtvnmmztkggtbamxsh.
-- No secrets here. Safe to re-run. Held news is never auto-approved.
create or replace function public.ald_robot_hold(
  p_token text, p_id text, p_note text default null)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_token(p_token);
  update public.news_submissions
     set status='hold', held_at=now(), decided_by='ALD Robot',
         hold_reason=left(coalesce(nullif(btrim(p_note),''),'Needs human check'),500)
   where id::text=p_id and status in ('pending','hold');
  if not found then raise exception 'submission not found'; end if;
  return json_build_object('ok',true,'id',p_id,'hold',true,
                           'decided_by','ALD Robot');
end $$;
grant execute on function public.ald_robot_hold(text,text,text)
  to anon, authenticated;

create or replace function public.ald_robot_learning_data(p_token text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_token(p_token);
  return (select coalesce(json_agg(row_to_json(t)), '[]'::json)
    from (select id, title, category, left(story, 3000) as story, source_url,
                 status, decided_by, reject_note, hold_reason, held_at,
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
