#!/usr/bin/env python3
"""America Life Daily archive backup (Tanvir 2026-12-23).

GitHub is the PRIMARY store for approved news (Tanvir 2026-12-23:
news text + photo live on GitHub, Supabase stays minimal). Runs
every 30 minutes: copies PUBLIC approved posts to archive/YYYY-MM.json
(full text), assets/share/<id>.svg (photo) and news/latest.json
(light list the homepage reads), and removes posts that are no
longer approved (deleted / rejected / copyright) from GitHub too.
Supabase keeps only a light stub per approved post (id/title/date/
excerpt) so deletions take effect instantly; the heavy story+photo
are stripped there by github-primary-storage.sql after export.

Privacy (hard rule): public GitHub must NEVER receive private data.
Only whitelisted public fields of APPROVED posts are written:
id, title, category, story, name (pen name shown on site),
source_url, created_at, approved_at, photo reference.
Submitter email, Gmail sign-in lists, email opt-ins, copyright
claimant details, pending/rejected posts and passwords/hashes are
never fetched or written here.

Safety: if the fetch fails or returns nothing, exit non-zero and
write nothing. This script never deletes anything in Supabase;
removing archived approved rows is a separate admin-only step
(archive-prune-setup.sql) after the static page is verified live.
"""
import base64
import html
import io
import json
import os
import re
import subprocess
import sys
import urllib.request
from datetime import datetime, timezone, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BASE = "https://americalifedaily.online/"
SUPABASE_URL = "https://rvbtvnmmztkggtbamxsh.supabase.co"
SUPABASE_KEY = "sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo"  # public by design
ARCHIVE_AFTER_DAYS = 180
# Tanvir 2026-12-23: 95% rule. If the GitHub tree is >=95% of 1 GB,
# archive TEXT only (tiny JSON) and do not add new share images;
# update_sitemap.py deletes one oldest share post per new post.
GITHUB_LIMIT_BYTES = 1024 ** 3
PUBLIC_FIELDS = ("id", "title", "category", "story", "name",
                 "source_url", "created_at", "approved_at")
CATNAME = {
    "top-headlines": "Top U.S. Headlines", "money-benefits": "Money & Benefits",
    "jobs-immigration": "Jobs & Immigration", "weather-health": "Weather & Health",
    "consumer-alerts": "Consumer Alerts", "world": "World",
    "others": "Community News",
}


def rpc(name, body):
    last = None
    for _ in range(3):
        try:
            req = urllib.request.Request(
                SUPABASE_URL + "/rest/v1/rpc/" + name,
                data=json.dumps(body).encode(),
                headers={"apikey": SUPABASE_KEY,
                         "Authorization": "Bearer " + SUPABASE_KEY,
                         "Content-Type": "application/json",
                         "Accept-Encoding": "identity", "Connection": "close"})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception as e:  # noqa: BLE001
            last = e
        try:
            out = subprocess.run(
                ["curl", "-s", "--retry", "3", "-X", "POST",
                 SUPABASE_URL + "/rest/v1/rpc/" + name,
                 "-H", "apikey: " + SUPABASE_KEY,
                 "-H", "Authorization: Bearer " + SUPABASE_KEY,
                 "-H", "Content-Type: application/json",
                 "-d", json.dumps(body)],
                capture_output=True, text=True, timeout=60)
            return json.loads(out.stdout)
        except Exception as e:  # noqa: BLE001
            last = e
    raise RuntimeError(f"RPC {name} failed: {last}")


def fetch_approved():
    rows, seen = [], set()
    for offset in range(0, 5000, 50):
        page = rpc("ald_approved_light_page", {"p_limit": 50, "p_offset": offset})
        if not isinstance(page, list):
            raise RuntimeError("unexpected RPC response")
        for r in page:
            rid = str(r.get("id") or "")
            if rid and r.get("title") and rid not in seen \
                    and re.fullmatch(r"[A-Za-z0-9-]+", rid):
                seen.add(rid)
                rows.append(r)
        if len(page) < 50:
            break
    if not rows:
        raise RuntimeError("no approved stories returned; refusing to write")
    return rows


def esc(s):
    return html.escape(str(s or ""), quote=True)


def write_if_changed(rel, content):
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    try:
        with open(path, encoding="utf-8") as f:
            if f.read() == content:
                return False
    except FileNotFoundError:
        pass
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    print("updated", rel)
    return True


def load_existing():
    """Previously archived posts by id (so posts already removed from
    Supabase stay in the archive forever)."""
    posts = {}
    adir = os.path.join(ROOT, "archive")
    if os.path.isdir(adir):
        for fn in sorted(os.listdir(adir)):
            if re.fullmatch(r"\d{4}-\d{2}\.json", fn):
                with open(os.path.join(adir, fn), encoding="utf-8") as f:
                    for p in json.load(f):
                        posts[str(p["id"])] = p
    return posts


def full_post(light):
    rid = str(light["id"])
    got = rpc("ald_community_article", {"p_id": rid})
    src = got[0] if got else light
    post = {k: src.get(k) for k in PUBLIC_FIELDS}
    post["id"] = rid
    # Photo: reference the shrunk share image on GitHub; never embed
    # base64 photo_data in the archive JSON (duplicates Supabase and
    # bloats GitHub). If no share image exists yet, build a shrunk one.
    if os.path.exists(os.path.join(ROOT, "assets", "share", rid + ".svg")):
        post["photo"] = "assets/share/" + rid + ".svg"
    elif src.get("photo_data"):
        if write_share_svg(rid, src["photo_data"]):
            post["photo"] = "assets/share/" + rid + ".svg"
    return post


def github_tree_pct():
    total = 0
    for dirpath, dirnames, filenames in os.walk(ROOT):
        if ".git" in dirnames:
            dirnames.remove(".git")
        for fn in filenames:
            try:
                total += os.path.getsize(os.path.join(dirpath, fn))
            except OSError:
                pass
    return total / GITHUB_LIMIT_BYTES


def write_share_svg(rid, photo_data):
    if github_tree_pct() >= 0.95:
        print("github >=95%: text-only archive, no new share image", rid)
        return False
    """Shrunk 640px share SVG from a data-URI photo (text, pushable)."""
    if not re.fullmatch(r"data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+",
                        photo_data or ""):
        return False
    ph = photo_data
    try:
        from PIL import Image
        im = Image.open(io.BytesIO(
            base64.b64decode(ph.split(",", 1)[1]))).convert("RGB")
        im.thumbnail((640, 360))
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=55, optimize=True)
        ph = ("data:image/jpeg;base64," +
              base64.b64encode(buf.getvalue()).decode())
    except Exception:
        pass  # no Pillow on this runner: embed original, still no JSON bloat
    write_if_changed(
        f"assets/share/{rid}.svg",
        '<svg xmlns="http://www.w3.org/2000/svg" '
        'xmlns:xlink="http://www.w3.org/1999/xlink" '
        'viewBox="0 0 1200 675"><image width="1200" height="675" '
        f'preserveAspectRatio="xMidYMid slice" xlink:href="{ph}"/></svg>')
    return True


def post_date(p):
    return str(p.get("approved_at") or p.get("created_at") or "")[:10]


def static_page(p):
    rid = str(p["id"])
    date = post_date(p)
    try:
        pretty = datetime.strptime(date, "%Y-%m-%d").strftime("%-d %B %Y")
    except ValueError:
        pretty = date
    photo = ""
    if p.get("photo"):
        photo = f'<img src="../{esc(p["photo"])}" alt="{esc(p["title"])}" style="width:100%;border-radius:12px">'
    elif p.get("photo_data"):
        photo = f'<img src="{esc(p["photo_data"])}" alt="{esc(p["title"])}" style="width:100%;border-radius:12px">'
    paras = "".join(f"<p>{esc(x.strip())}</p>"
                    for x in re.split(r"\n\s*\n", p.get("story") or "") if x.strip())
    source = ""
    if p.get("source_url") and re.match(r"https://", str(p["source_url"])):
        source = (f'<div style="border:1px solid #ccc;border-radius:10px;padding:12px">'
                  f'<strong>Source</strong><br><a href="{esc(p["source_url"])}" '
                  f'rel="noopener nofollow">{esc(p["source_url"])}</a></div>')
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(p['title'])} | America Life Daily</title>
<link rel="canonical" href="{BASE}archive/{rid}.html">
</head><body style="font-family:Arial,sans-serif;max-width:760px;margin:0 auto;padding:20px;line-height:1.65">
<p><a href="../index.html">America Life Daily</a> · {esc(CATNAME.get(p.get('category'), 'Community News'))}</p>
<h1>{esc(p['title'])}</h1>
<p style="font-weight:700;color:#8b1a1a">📅 {esc(pretty)} · By {esc(p.get('name') or 'Reader')}</p>
{photo}
{paras}
{source}
<p><a href="../index.html">← Latest News</a></p>
</body></html>
"""


def main():
    rows = fetch_approved()
    posts = load_existing()
    # Deletion sync: a post no longer approved (admin delete, reject,
    # copyright claim) must also leave GitHub. Safety: if the approved
    # list suddenly shrank a lot, something is wrong upstream -- abort
    # removals rather than wipe the archive on a partial fetch.
    approved_ids = {str(r["id"]) for r in rows}
    gone = [rid for rid in posts if rid not in approved_ids]
    if gone and len(rows) < max(10, len(posts) // 2):
        raise RuntimeError(
            f"approved list shrank suspiciously ({len(rows)} vs "
            f"{len(posts)} archived); refusing deletion sync")
    for rid in gone:
        del posts[rid]
        for rel in (f"share/{rid}.html", f"assets/share/{rid}.svg",
                    f"archive/{rid}.html"):
            fp = os.path.join(ROOT, rel)
            if os.path.exists(fp):
                os.remove(fp)
                print("removed (no longer approved)", rel)
    for p in posts.values():
        if p.get("photo_data") and write_share_svg(str(p["id"]), p["photo_data"]):
            p["photo"] = "assets/share/" + str(p["id"]) + ".svg"
            del p["photo_data"]
    new = 0
    for r in rows:
        rid = str(r["id"])
        if rid not in posts:
            posts[rid] = full_post(r)
            new += 1
    # Safety: never write anything that looks like a private email field.
    blob = json.dumps(list(posts.values()))
    if '"email"' in blob or "claimant" in blob:
        raise RuntimeError("private field detected; refusing to write")
    changed = False
    by_month = {}
    for p in posts.values():
        by_month.setdefault(post_date(p)[:7] or "unknown", []).append(p)
    for month, items in by_month.items():
        items.sort(key=lambda p: str(p.get("approved_at") or ""), reverse=True)
        changed |= write_if_changed(
            f"archive/{month}.json",
            json.dumps(items, ensure_ascii=False, indent=1) + "\n")
    index = [{"id": p["id"], "title": p["title"], "category": p.get("category"),
              "date": post_date(p), "author": p.get("name"),
              "url": f"community.html?id={p['id']}",
              "archive_url": f"archive/{p['id']}.html"}
             for p in sorted(posts.values(),
                             key=lambda p: str(p.get("approved_at") or ""),
                             reverse=True)]
    changed |= write_if_changed(
        "archive/index.json",
        json.dumps({"count": len(index), "posts": index},
                   ensure_ascii=False, indent=1) + "\n")
    # Static pages for old posts: after these are live, the Supabase
    # row may be removed by the admin-only prune RPC; news still shows.
    cutoff = (datetime.now(timezone.utc) - timedelta(days=ARCHIVE_AFTER_DAYS)).date()
    static = 0
    for p in posts.values():
        try:
            d = datetime.strptime(post_date(p), "%Y-%m-%d").date()
        except ValueError:
            continue
        if d <= cutoff:
            changed |= write_if_changed(f"archive/{p['id']}.html", static_page(p))
            static += 1
    # Light list for the homepage: newest 200, excerpt + GitHub photo.
    # 9.9.12: credit travels separately - the 220-char excerpt cuts the
    # credit at the story end, so cards/site-light could not see it.
    def _credit(p):
        m = re.search(r"((?:Representative photo|Photo):[^\n]{3,160})",
                      p.get("story") or "")
        return m.group(1).strip() if m else ""
    latest = [{"id": p["id"], "title": p["title"],
               "category": p.get("category"),
               "story": re.sub(r"\s+", " ", p.get("story") or "")[:220],
               "credit": _credit(p),
               "name": p.get("name"), "source_url": p.get("source_url"),
               "photo": p.get("photo"),
               "created_at": p.get("created_at"),
               "approved_at": p.get("approved_at")}
              for p in sorted(posts.values(),
                              key=lambda p: str(p.get("approved_at") or ""),
                              reverse=True)[:200]]
    # share/ is committed by the 30-min sitemap workflow, so the
    # auto-updated copies live there (workflow files cannot be
    # edited through the connector: 403).
    changed |= write_if_changed(
        "share/latest.json",
        json.dumps({"count": len(latest), "posts": latest},
                   ensure_ascii=False, indent=1) + "\n")
    for month, items in by_month.items():
        changed |= write_if_changed(
            f"share/archive-{month}.json",
            json.dumps(items, ensure_ascii=False, indent=1) + "\n")
    changed |= write_if_changed("archive/README.md", README)
    print(f"archived posts: {len(posts)} (new {new}) | static old pages: {static} "
          f"| changed: {changed}")


README = """# America Life Daily — News Archive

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
"""

if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001
        print("ERROR:", e, file=sys.stderr)
        sys.exit(1)
