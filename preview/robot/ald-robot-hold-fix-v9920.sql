-- America Life Daily Version 76+77: true news confirmed by trusted
-- sources approves out of Hold; ALL robot work is ALD STAFF.
-- Run ONCE in Supabase SQL Editor, project rvbtvnmmztkggtbamxsh.
-- No secrets here. Safe to re-run.
create or replace function public.ald_robot_decide(
  p_token text, p_id text, p_approve boolean, p_note text default null)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_token(p_token);
  if p_approve then
    insert into public.ald_submitter_contacts
      (submission_id, name, email, title, created_at)
    select id, name, email, title, created_at
      from public.news_submissions
     where id::text=p_id and status in ('pending','hold')
       and email<>'deleted@deleted.invalid'
    on conflict (submission_id) do nothing;
    update public.news_submissions
       set status='approved', approved_at=now(), rejected_at=null,
           reject_note=null, hold_reason=null, decided_by='ALD STAFF',
           email='deleted@deleted.invalid'
     where id::text=p_id and status in ('pending','hold');
  else
    if btrim(coalesce(p_note,''))='' then
      raise exception 'reject reason required: write why this is rejected';
    end if;
    update public.news_submissions
       set status='rejected', rejected_at=now(), decided_by='ALD STAFF',
           reject_note=left(btrim(p_note),500)
     where id::text=p_id and status in ('pending','hold');
  end if;
  if not found then raise exception 'submission not found'; end if;
  return json_build_object('ok',true,'id',p_id,'approved',p_approve,
                           'decided_by','ALD STAFF');
end $$;
grant execute on function public.ald_robot_decide(text,text,boolean,text)
  to anon, authenticated;

create or replace function public.ald_robot_hold(
  p_token text, p_id text, p_note text default null)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_token(p_token);
  update public.news_submissions
     set status='hold', held_at=now(), decided_by='ALD STAFF',
         hold_reason=left(coalesce(nullif(btrim(p_note),''),'Needs human check'),500)
   where id::text=p_id and status in ('pending','hold');
  if not found then raise exception 'submission not found'; end if;
  return json_build_object('ok',true,'id',p_id,'hold',true,
                           'decided_by','ALD STAFF');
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
