/* Stories ONLY Supabase config — separate project, never newspaper.
   Project ref: fvwruafwbvocowxyyjqw
   Fill publishableKey from that Stories project (publishable/anon key is
   safe to embed: RLS locked, RPC-only access). Until filled, Stories
   visitor counting sends NOTHING anywhere — never to newspaper. */
window.ALD_STORIES_SUPABASE = {
  url: 'https://fvwruafwbvocowxyyjqw.supabase.co',
  publishableKey: ''
};
