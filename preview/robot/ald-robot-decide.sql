-- ALD Robot review decisions (Version 41.1 preview, NOT run yet)
-- Run ONCE in Supabase SQL Editor (project rvbtvnmmztkggtbamxsh) only when
-- Tanvir approves going live. Same safety as ald_token_decide, but every
-- decision is recorded as decided_by = 'ALD Robot' (Review by ALD Robot),
-- separate from 'Muse review'. Reject reason is required. No secrets here.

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
     where id::text=p_id and status='pending'
       and email<>'deleted@deleted.invalid'
    on conflict (submission_id) do nothing;
    update public.news_submissions
       set status='approved', approved_at=now(), rejected_at=null,
           reject_note=null, decided_by='ALD Robot',
           email='deleted@deleted.invalid'
     where id::text=p_id and status='pending';
  else
    if btrim(coalesce(p_note,''))='' then
      raise exception 'reject reason required: write why this is rejected';
    end if;
    update public.news_submissions
       set status='rejected', rejected_at=now(), decided_by='ALD Robot',
           reject_note=left(btrim(p_note),500)
     where id::text=p_id and status='pending';
  end if;
  if not found then raise exception 'submission not found'; end if;
  return json_build_object('ok',true,'id',p_id,'approved',p_approve,
                           'decided_by','ALD Robot');
end $$;
grant execute on function public.ald_robot_decide(text,text,boolean,text)
  to anon, authenticated;
