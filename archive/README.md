# America Life Daily — News Archive

Automatic backup of PUBLIC approved community news from Supabase,
written every 30 minutes by `.github/scripts/archive_backup.py` (free, GitHub
Actions, no Muse credit).

- `YYYY-MM.json` — full public story text for that month.
- `index.json` — list of every archived post.
- `../news/latest.json` — light newest-200 list the homepage reads.
- `<id>.html` — static page for posts older than 180 days, so the
  news still shows after its Supabase row is removed.

95% rule (Tanvir 2026-12-23): if Supabase or GitHub reaches 95%
full, ONE old post is deleted for each NEW post (Supabase:
storage-auto-prune-95.sql trigger on approval, oldest approved
>7 days; GitHub: update_sitemap.py deletes one oldest share
page/image per new post, archive JSON text kept). Below 95%
nothing is auto-deleted. No bulk delete.

Private data is NEVER archived here: no submitter email, no Gmail
sign-in list, no email opt-ins, no copyright claimant details, no
pending/rejected posts, no passwords. Those stay only in Supabase.
