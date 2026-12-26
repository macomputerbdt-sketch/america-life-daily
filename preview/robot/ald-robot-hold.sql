-- America Life Daily: ALD STAFF Hold folder (Version 43)
-- Run ONCE in Supabase SQL Editor, project rvbtvnmmztkggtbamxsh.
-- Robot holds move to status='hold' (out of Waiting) with the reason.
-- Admin Hold folder reads them; owner/admin Approve/Reject from Hold.
-- No secrets here. Safe to re-run.

alter table public.news_submissions
  add column if not exists hold_reason text,
  add column if not exists held_at timestamptz;

do $$
declare c text;
begin
  select conname into c from pg_constraint
   where conrelid = 'public.news_submissions'::regclass
     and contype = 'c' and pg_get_constraintdef(oid) ilike '%status%';
  if c is not null then
    execute format('alter table public.news_submissions drop constraint %I', c);
  end if;
end $$;
alter table public.news_submissions
  add constraint news_submissions_status_check
  check (status in ('pending','approved','rejected','hold'));

-- Robot records a hold (token-gated, same token as review).
create or replace function public.ald_robot_hold(
  p_token text, p_id text, p_note text default null)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_token(p_token);
  update public.news_submissions
     set status='hold', held_at=now(), decided_by='ALD STAFF',
         hold_reason=left(coalesce(nullif(btrim(p_note),''),'Needs human check'),500)
   where id::text=p_id and status='pending';
  if not found then raise exception 'submission not found'; end if;
  return json_build_object('ok',true,'id',p_id,'hold',true,
                           'decided_by','ALD STAFF');
end $$;
grant execute on function public.ald_robot_hold(text,text,text)
  to anon, authenticated;

-- Admin Hold list (reviewer password, no submitter email).
create or replace function public.ald_admin_hold(p_password text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_reviewer(p_password);
  return (select coalesce(json_agg(row_to_json(t) order by t.held_at asc),'[]'::json)
    from (select id,title,category,story,name,source_url,photo_data,
                 created_at,held_at,hold_reason,decided_by
          from public.news_submissions where status='hold'
          order by held_at asc limit 100) t);
end $$;
grant execute on function public.ald_admin_hold(text)
  to anon, authenticated;

-- Approve/Reject from Hold (reject reason required, actor recorded).
create or replace function public.ald_admin_hold_decide(
  p_password text, p_id text, p_approve boolean, p_note text default null)
returns json language plpgsql security definer
set search_path = public, extensions as $$
declare actor text;
begin
  perform public.ald_check_reviewer(p_password);
  actor := public.ald_actor_name(p_password);
  if p_approve then
    insert into public.ald_submitter_contacts
      (submission_id, name, email, title, created_at)
    select id, name, email, title, created_at
      from public.news_submissions
     where id::text=p_id and status='hold'
       and email<>'deleted@deleted.invalid'
    on conflict (submission_id) do nothing;
    update public.news_submissions
       set status='approved', approved_at=now(), rejected_at=null,
           reject_note=null, hold_reason=null, held_at=null,
           decided_by=actor, email='deleted@deleted.invalid'
     where id::text=p_id and status='hold';
  else
    if btrim(coalesce(p_note,''))='' then
      raise exception 'reject reason required: write why this is rejected';
    end if;
    update public.news_submissions
       set status='rejected', rejected_at=now(), decided_by=actor,
           reject_note=left(btrim(p_note),500),
           hold_reason=null, held_at=null
     where id::text=p_id and status='hold';
  end if;
  if not found then raise exception 'submission not found'; end if;
  return json_build_object('ok',true,'id',p_id,'approved',p_approve);
end $$;
grant execute on function public.ald_admin_hold_decide(text,text,boolean,text)
  to anon, authenticated;

notify pgrst, 'reload schema';
