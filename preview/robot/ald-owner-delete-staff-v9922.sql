-- America Life Daily Version 9.9.22: owner-only delete of ALD STAFF news.
-- Run ONCE in Supabase SQL Editor, NEWSPAPER project rvbtvnmmztkggtbamxsh.
-- Moves the robot post to private Rejected (not permanent); owner can
-- approve it back from Rejected. Review admins cannot use this.
create or replace function public.ald_owner_delete_staff_news(
  p_password text, p_owner_password text, p_id text)
returns json language plpgsql security definer
set search_path = public, extensions as $$
begin
  perform public.ald_check_admin(p_password);
  perform public.ald_check_owner(p_owner_password);
  update public.news_submissions
     set status='rejected', rejected_at=now(), approved_at=null,
         decided_by='Owner',
         reject_note='Deleted by owner from ALD STAFF posts (moved to Rejected).'
   where id::text=p_id and status='approved' and name='ALD STAFF';
  if not found then raise exception 'ALD STAFF published news not found'; end if;
  return json_build_object('ok',true,'id',p_id,'moved_to','rejected');
end $$;
grant execute on function public.ald_owner_delete_staff_news(text,text,text)
  to anon, authenticated;
notify pgrst, 'reload schema';
