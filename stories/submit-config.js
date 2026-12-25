/* Stories Version 9: SEPARATE Supabase project for Stories only.
   Tanvir's rule: Stories backend must be a separate Supabase project —
   never the newspaper project/tables/data.
   Project: america-life-daily-stories (ref fvwruafwbvocowxyyjqw).
   The publishable key is safe to embed: RLS is locked, access only
   via RPCs. Setup: run stories-supabase-setup.sql once in that
   project's SQL Editor (no password in the SQL), then Tanvir claims
   the review password immediately at /stories/review.html. */
window.ALD_STORIES_SUPABASE = {
  url: 'https://fvwruafwbvocowxyyjqw.supabase.co',
  publishableKey: 'sb_publishable_fEwdcLPdWTKhmoMWJ2HU5Q_s-UIvcWJ'
};
