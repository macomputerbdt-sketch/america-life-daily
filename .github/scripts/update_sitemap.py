#!/usr/bin/env python3
"""America Life Daily sitemap/feed/share auto-update (Tanvir 2026-12-23).

Runs free on GitHub Actions every 6 hours (and manually), so newly
approved community news reaches sitemap.xml, feed.xml and share-preview
pages without Muse credit or a manual rebuild.

Safety/privacy:
- Public light RPC only (ald_approved_light_page): approved stories,
  no submitter email, no photo in the list call. The publishable key
  below is public by design (already in every page of the site).
- No secrets, no admin/owner password, no news writing/approving:
  this only lists stories that are already approved and public.
- If the fetch fails or returns nothing, exit non-zero and write
  nothing, so a bad run can never wipe the sitemap.
- Only sitemap.xml, feed.xml, share/<id>.html, assets/share/<id>.svg
  and the __aldShareIds list inside community.html are touched.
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
from datetime import datetime, timezone
from email.utils import format_datetime, parsedate_to_datetime
from xml.sax.saxutils import escape as xesc

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BASE = "https://americalifedaily.online/"
DOMAIN = "americalifedaily.online"
SUPABASE_URL = "https://rvbtvnmmztkggtbamxsh.supabase.co"
SUPABASE_KEY = "sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo"
HREFLANG_LANGS = ["en", "bn", "ar", "hi", "ur", "es", "fr", "de", "ru",
                  "zh-CN", "pt", "ja", "ko", "tr", "id"]
CATNAME = {
    "top-headlines": "Top U.S. Headlines",
    "money-benefits": "Money & Benefits",
    "jobs-immigration": "Jobs & Immigration",
    "weather-health": "Weather & Health",
    "consumer-alerts": "Consumer Alerts",
    "world": "World",
    "others": "Community News",
}
MAX_STORIES = 2000
SHARE_LATEST = 500
FEED_LATEST = 120


def rpc(name, body):
    """POST a public RPC; urllib first, curl fallback (chunked-read
    drops have been seen against Supabase). Raises on total failure."""
    last = None
    for _ in range(3):
        try:
            req = urllib.request.Request(
                SUPABASE_URL + "/rest/v1/rpc/" + name,
                data=json.dumps(body).encode(),
                headers={"apikey": SUPABASE_KEY,
                         "Authorization": "Bearer " + SUPABASE_KEY,
                         "Content-Type": "application/json",
                         "Accept-Encoding": "identity",
                         "Connection": "close"})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception as e:  # noqa: BLE001 - retry/fallback below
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
    for offset in range(0, MAX_STORIES, 50):
        page = rpc("ald_approved_light_page",
                   {"p_limit": 50, "p_offset": offset})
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


def read(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return f.read()


def write_if_changed(rel, content):
    path = os.path.join(ROOT, rel)
    try:
        if read(rel) == content:
            return False
    except FileNotFoundError:
        pass
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    print("updated", rel)
    return True


def story_date(r):
    return str(r.get("approved_at") or r.get("created_at") or "")[:10]


def update_sitemap(rows):
    old = read("sitemap.xml")
    fresh = max([story_date(r) for r in rows] + ["2026-12-18"])
    keep = []
    for line in old.splitlines():
        if not line.startswith("<url>"):
            continue
        if "community.html?id=" in line or "/share/" in line:
            continue  # rebuilt below from the live approved list
        loc = re.search(r"<loc>([^<]+)</loc>", line)
        url = loc.group(1) if loc else ""
        if url in (BASE, BASE + "all-news.html") or "/categories/" in url:
            line = re.sub(r"<lastmod>[^<]*</lastmod>",
                          f"<lastmod>{fresh}</lastmod>", line, count=1)
        keep.append(line)
    if not keep:
        raise RuntimeError("existing sitemap has no static entries; abort")
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
          'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" '
          'xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    sm += keep
    for r in rows:
        cu = BASE + "share/" + str(r["id"]) + ".html"
        entry = (f"<url><loc>{xesc(cu)}</loc>"
                 f"<lastmod>{xesc(story_date(r) or fresh)}</lastmod>")
        for lang in HREFLANG_LANGS:
            alt = cu if lang == "en" else cu + "?lang=" + lang
            entry += (f'<xhtml:link rel="alternate" hreflang="{lang}" '
                      f'href="{xesc(alt)}"/>')
        entry += (f'<xhtml:link rel="alternate" hreflang="x-default" '
                  f'href="{xesc(cu)}"/></url>')
        sm.append(entry)
    sm.append("</urlset>")
    return write_if_changed("sitemap.xml", "\n".join(sm) + "\n"), len(sm) - 3


def update_feed(rows):
    old = read("feed.xml")
    items = []  # (timestamp, xml)
    for m in re.finditer(r"<item>.*?</item>", old, re.S):
        x = m.group(0)
        if "community.html?id=" in x or "/share/" in x:
            continue  # rebuilt below
        pub = re.search(r"<pubDate>([^<]+)</pubDate>", x)
        try:
            ts = parsedate_to_datetime(pub.group(1)).timestamp() if pub else 0
        except Exception:
            ts = 0
        items.append((ts, x))
    for r in rows:
        link = BASE + "share/" + str(r["id"]) + ".html"
        when = str(r.get("approved_at") or r.get("created_at") or "")
        try:
            dt = datetime.fromisoformat(when.replace("Z", "+00:00"))
            pub = format_datetime(dt.astimezone(timezone.utc))
            ts = dt.timestamp()
        except Exception:
            continue
        desc = re.sub(r"\s+", " ", r.get("story") or "")[:300]
        items.append((ts,
                      f"<item><title>{xesc(r['title'])}</title>"
                      f"<link>{xesc(link)}</link><guid>{xesc(link)}</guid>"
                      f"<pubDate>{pub}</pubDate>"
                      f"<category>{xesc(CATNAME.get(r.get('category'), 'Community News'))}</category>"
                      f"<description>{xesc(desc)}</description></item>"))
    items.sort(key=lambda t: -t[0])
    body = "".join(x for _, x in items[:FEED_LATEST])
    feed = ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">'
            f"<channel><title>America Life Daily</title><link>{BASE}</link>\n"
            "<description>News That Matters to Your Everyday Life</description>"
            f"<language>en-us</language>\n{body}</channel></rss>\n")
    return write_if_changed("feed.xml", feed)


def share_photo(rid):
    try:
        got = rpc("ald_community_article", {"p_id": rid})
        if got:
            return got[0].get("photo_data") or ""
    except Exception as e:  # noqa: BLE001 - generic preview image then
        print("photo fetch failed", rid, e)
    return ""



def fmt_day(iso):
    try:
        return datetime.fromisoformat(str(iso).replace("Z","+00:00")).strftime("%d %B %Y").lstrip("0")
    except Exception:
        return str(iso or "")[:10]

def story_page(r, og_img, has_photo):
    rid=str(r["id"]); url=BASE+"share/"+rid+".html"
    title=str(r.get("title") or "News"); story=str(r.get("story") or "")
    desc=re.sub(r"\s+"," ",story)[:200]
    when=str(r.get("approved_at") or r.get("created_at") or "")
    cat=CATNAME.get(r.get("category"),"Community News")
    paras="".join(f"<p>{esc(re.sub(r'(?im)\\s*\\bSources?\\s*:[^\\n]*$', '', x.strip()).strip())}</p>" for x in re.split(r"\n\s*\n",story) if re.sub(r"(?im)\s*\bSources?\s*:[^\n]*$","",x.strip()).strip())
    src=str(r.get("source_url") or "")
    src_html=(f'<div class="src"><strong>Source</strong><br><a href="{esc(src)}" rel="noopener nofollow">{esc(src)}</a></div>' if re.match(r"https://",src) else "")
    img=(f'<img src="/assets/share/{rid}.svg" alt="{esc(title)}" width="1200" height="675">' if has_photo else "")
    ld=json.dumps({"@context":"https://schema.org","@type":"NewsArticle","headline":title,"description":desc,"datePublished":when,"dateModified":when,"articleSection":cat,"inLanguage":"en-US","author":{"@type":"Person","name":r.get("name") or "Reader"},"publisher":{"@type":"Organization","name":"America Life Daily","url":BASE},"isAccessibleForFree":True,"image":[og_img],"mainEntityOfPage":{"@type":"WebPage","@id":url}},ensure_ascii=False)
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)} | America Life Daily</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{esc(url)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="America Life Daily">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(url)}"><meta property="og:image" content="{esc(og_img)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}"><meta name="twitter:image" content="{esc(og_img)}">
<script type="application/ld+json">{ld}</script>
<style>body{{margin:0;font-family:Georgia,serif;background:#f4f6fb;color:#14213d}}@media(prefers-color-scheme:dark){{body{{background:#0b1220;color:#eef2ff}}main{{background:#121c30!important}}.src{{background:#0b1220!important}}a{{color:#7db4ff}}}}
header{{background:linear-gradient(135deg,#003d99,#0066ff 60%,#e8112d 140%);color:#fff;padding:18px;text-align:center;font-family:Arial,sans-serif}}header a{{color:#fff;text-decoration:none;font-weight:800;font-size:24px}}
main{{max-width:760px;margin:18px auto;background:#fff;border-radius:18px;padding:26px 22px;box-shadow:0 8px 30px rgba(20,33,61,.14)}}h1{{line-height:1.25;font-size:32px}}.date{{font-family:Arial,sans-serif;font-weight:700;color:#c8102e}}img{{width:100%;height:auto;border-radius:14px}}p{{font-size:18px;line-height:1.75}}.src{{background:#f4f6fb;border-radius:12px;padding:14px;word-break:break-all}}.btn{{display:inline-block;background:#0066ff;color:#fff!important;padding:12px 18px;border-radius:999px;text-decoration:none;font-family:Arial,sans-serif;font-weight:700}}</style>
</head><body><!-- ald-static-article -->
<header><a href="/">America Life Daily</a></header><main>
<div>{esc(cat)}</div><h1>{esc(title)}</h1>
<p class="date">{esc(fmt_day(when))} · {esc(cat)} · By {esc(r.get("name") or "Reader")}</p>
{img}{paras}{src_html}
<p><a class="btn" href="/">← Latest News</a></p>
</main><script src="../assets/share.js?v=20261223-share2"></script></body></html>
"""

def update_share_pages(rows):
    changed = False
    ids = []
    for r in rows[:SHARE_LATEST]:
        rid = str(r["id"])
        share_rel = f"share/{rid}.html"
        svg_rel = f"assets/share/{rid}.svg"
        if os.path.exists(os.path.join(ROOT, share_rel)) and "ald-static-article" in read(share_rel):
            ids.append(rid)
            continue  # already built; approved stories do not change
        desc = re.sub(r"\s+", " ", r.get("story") or "")[:200]
        target = BASE + "community.html?id=" + rid
        og_img = ("https://wsrv.nl/?url=" + DOMAIN +
                  "/assets/images/us-capitol-congress-veto-override.svg"
                  "&output=jpg&w=1200&h=675&fit=cover")
        has_photo = os.path.exists(os.path.join(ROOT, svg_rel))
        if has_photo:
            og_img = ("https://wsrv.nl/?url=" + DOMAIN +
                      f"/assets/share/{rid}.svg&output=jpg&w=1200&h=675&fit=cover")
        ph = "" if has_photo else share_photo(rid)
        if re.fullmatch(r"data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+", ph or ""):
            try:  # shrink preview photo so the repo stays small
                from PIL import Image
                im = Image.open(io.BytesIO(
                    base64.b64decode(ph.split(",", 1)[1]))).convert("RGB")
                im.thumbnail((640, 360))
                buf = io.BytesIO()
                im.save(buf, "JPEG", quality=55, optimize=True)
                ph = ("data:image/jpeg;base64," +
                      base64.b64encode(buf.getvalue()).decode())
            except Exception:
                pass
            changed |= write_if_changed(
                svg_rel,
                '<svg xmlns="http://www.w3.org/2000/svg" '
                'xmlns:xlink="http://www.w3.org/1999/xlink" '
                'viewBox="0 0 1200 675"><image width="1200" height="675" '
                f'preserveAspectRatio="xMidYMid slice" xlink:href="{ph}"/></svg>')
            og_img = ("https://wsrv.nl/?url=" + DOMAIN +
                      f"/assets/share/{rid}.svg&output=jpg&w=1200&h=675&fit=cover")
        if ph: has_photo=True
        changed |= write_if_changed(share_rel, story_page(r, og_img, has_photo))
        ids.append(rid)
    # Share button must know which stories have a share page.
    page = read("community.html")
    new_page, n = re.subn(r"window\.__aldShareIds=\[.*?\];",
                          "window.__aldShareIds=" + json.dumps(ids) + ";",
                          page, count=1, flags=re.S)
    if n:
        changed |= write_if_changed("community.html", new_page)
    return changed, len(ids)


def main():
    rows = fetch_approved()
    print("approved stories:", len(rows), "| latest:", rows[0]["title"])
    c1, urls = update_sitemap(rows)
    c2 = update_feed(rows)
    c3, shares = update_share_pages(rows)
    print(f"sitemap urls: {urls} | share pages listed: {shares} | "
          f"changed: {bool(c1 or c2 or c3)}")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001 - fail loudly, write nothing more
        print("ERROR:", e, file=sys.stderr)
        sys.exit(1)
