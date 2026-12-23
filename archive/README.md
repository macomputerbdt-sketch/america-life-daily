# America Life Daily — News Archive

Automatic backup of PUBLIC approved community news from Supabase,
written daily by `.github/scripts/archive_backup.py` (free, GitHub
Actions, no Muse credit).

- `YYYY-MM.json` — full public story text for that month.
- `index.json` — list of every archived post.
- `<id>.html` — static page for posts older than 180 days, so the
  news still shows after its Supabase row is removed.

Private data is NEVER archived here: no submitter email, no Gmail
sign-in list, no email opt-ins, no copyright claimant details, no
pending/rejected posts, no passwords. Those stay only in Supabase.
