#!/usr/bin/env python3
"""Stories sitemap auto-update (Tanvir 2026-12-30).

Runs free on GitHub Actions every 4 hours (and manually), so newly
approved Stories (robot Staff + reader) reach stories/sitemap.xml
automatically — no push, no Allow from Tanvir, no Muse credit.

Safety:
- Public RPC only (ald_stories_approved) on the SEPARATE Stories
  Supabase project; publishable key read from stories/submit-config.js
  (public by design, already in every Stories page). No secrets.
- Append-only: existing sitemap entries (186 language links, hreflang,
  story pages) are preserved exactly; only missing approved story
  URLs are added. Never touches newspaper files or its sitemap.
- If the fetch fails or returns nothing, exit non-zero and write
  nothing, so a bad run can never wipe or shrink the sitemap.
"""
import datetime
import json
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
SM_PATH = ROOT / "stories" / "sitemap.xml"
CFG_PATH = ROOT / "stories" / "submit-config.js"


def backend_slugs():
    cfg = CFG_PATH.read_text(encoding="utf-8")
    url = re.search(r"url:\s*['\"]([^'\"]+)['\"]", cfg).group(1)
    key = re.search(r"publishableKey:\s*['\"]([^'\"]+)['\"]", cfg).group(1)
    rows = None
    for _ in range(3):
        try:
            req = urllib.request.Request(
                url + "/rest/v1/rpc/ald_stories_approved",
                data=b"{}",
                headers={"apikey": key, "Authorization": "Bearer " + key,
                         "Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=30) as resp:
                rows = json.load(resp) or []
            break
        except Exception:
            rows = None
    if rows is None:  # same curl fallback build_stories.py uses
        import subprocess
        out = subprocess.check_output(
            ["curl", "-s", "--http1.1", "-X", "POST",
             url + "/rest/v1/rpc/ald_stories_approved",
             "-H", "apikey: " + key, "-H", "Authorization: Bearer " + key,
             "-H", "Content-Type: application/json", "-d", "{}"],
            timeout=30)
        rows = json.loads(out) or []
    rows.sort(key=lambda r: r.get("reviewed_at") or "", reverse=True)
    return [r["slug"] for r in rows if r.get("slug")]


def main():
    try:
        slugs = backend_slugs()
    except Exception as e:
        print("Stories sitemap fetch failed, writing nothing:", e)
        return 1
    if not slugs:
        print("No approved Stories returned; writing nothing.")
        return 1
    cur = SM_PATH.read_text(encoding="utf-8", errors="ignore")
    if "</urlset>" not in cur:
        print("sitemap.xml malformed; writing nothing.")
        return 1
    missing = [s for s in slugs
               if ("?story=" + s) not in cur and ("/" + s + ".html") not in cur]
    print("backend", len(slugs), "missing", missing)
    if not missing:
        print("Stories sitemap already current.")
        return 0
    today = datetime.date.today().isoformat()
    entries = "".join(
        "  <url><loc>https://americalifedaily.online/stories/?story=%s</loc>"
        "<lastmod>%s</lastmod><changefreq>daily</changefreq>"
        "<priority>0.8</priority></url>\n" % (s, today) for s in missing)
    SM_PATH.write_text(cur.replace("</urlset>", entries + "</urlset>"),
                       encoding="utf-8")
    print("Stories sitemap updated with", missing)
    return 0


if __name__ == "__main__":
    sys.exit(main())
