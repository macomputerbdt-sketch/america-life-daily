-- ALD STAFF review decisions (Version 41.2 preview, NOT run yet)
-- Run ONCE in Supabase SQL Editor (project rvbtvnmmztkggtbamxsh) only when
-- Tanvir approves going live. Same safety as ald_token_decide, but every
-- decision is recorded as decided_by = 'ALD STAFF' (Review by ALD STAFF),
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
           reject_note=null, decided_by='ALD STAFF',
           email='deleted@deleted.invalid'
     where id::text=p_id and status='pending';
  else
    if btrim(coalesce(p_note,''))='' then
      raise exception 'reject reason required: write why this is rejected';
    end if;
    update public.news_submissions
       set status='rejected', rejected_at=now(), decided_by='ALD STAFF',
           reject_note=left(btrim(p_note),500)
     where id::text=p_id and status='pending';
  end if;
  if not found then raise exception 'submission not found'; end if;
  return json_build_object('ok',true,'id',p_id,'approved',p_approve,
                           'decided_by','ALD STAFF');
end $$;
grant execute on function public.ald_robot_decide(text,text,boolean,text)
  to anon, authenticated;

-- Self-learning + photo fingerprint (Version 41.2, NOT run yet).
-- Token-gated only. Returns past decisions so ALD STAFF can learn from
-- HUMAN/Muse decisions (it ignores decided_by='ALD STAFF' in code).
-- No email/name, no photo data - only an md5 photo fingerprint.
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
          where status in ('approved','rejected')
          order by coalesce(approved_at, rejected_at, created_at) desc
          limit 500) t);
end $$;
grant execute on function public.ald_robot_learning_data(text)
  to anon, authenticated;

-- Pending detail with photo fingerprint (hash only, payload stays light).
create or replace function public.ald_robot_pending_detail(p_token text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_token(p_token);
  return (select coalesce(json_agg(row_to_json(t) order by t.created_at asc), '[]'::json)
    from (select id, title, category, story, name, source_url,
                 (photo_data is not null) as has_photo,
                 case when photo_data is null then null
                      else md5(photo_data) end as photo_hash,
                 created_at
          from public.news_submissions where status = 'pending'
          order by created_at asc limit 50) t);
end $$;
grant execute on function public.ald_robot_pending_detail(text)
  to anon, authenticated;

-- Storage watch (Version 41.2, NOT run yet): token-gated counts/bytes only,
-- no emails or story text. Robot warns at 75/90/95%; it never deletes.
create or replace function public.ald_robot_storage(p_token text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_token(p_token);
  return json_build_object(
    'db_bytes', pg_database_size(current_database()),
    'limit_bytes', 524288000,
    'news_bytes', (select coalesce(sum(length(coalesce(title,''))
      + length(coalesce(story,'')) + length(coalesce(photo_data,''))),0)
      from public.news_submissions),
    'photo_bytes', (select coalesce(sum(length(photo_data)),0)
      from public.news_submissions where photo_data is not null),
    'approved', (select count(*) from public.news_submissions
      where status='approved'),
    'pending', (select count(*) from public.news_submissions
      where status='pending'),
    'rejected', (select count(*) from public.news_submissions
      where status='rejected'));
end $$;
grant execute on function public.ald_robot_storage(text)
  to anon, authenticated;
