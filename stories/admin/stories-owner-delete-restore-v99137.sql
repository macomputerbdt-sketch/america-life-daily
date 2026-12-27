-- Stories Version 9.91.37: owner restore for hidden built-in Staff stories.
-- Run ONCE in SEPARATE Stories Supabase (america-life-daily-stories,
-- ref fvwruafwbvocowxyyjqw). NEVER newspaper project.
-- Delete (hide) already exists: ald_stories_hide_story (owner-only).
create or replace function public.ald_stories_unhide_story(p_password text, p_slug text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.ald_stories_check_admin(p_password) then
    return jsonb_build_object('ok',false,'error','Owner only.'); end if;
  delete from public.stories_hidden_slugs where slug = p_slug;
  return jsonb_build_object('ok',true);
end $$;
grant execute on function public.ald_stories_unhide_story(text,text) to anon;
notify pgrst, 'reload schema';
