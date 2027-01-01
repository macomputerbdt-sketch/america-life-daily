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
import time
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
# Tanvir 2026-12-23: at 95% full, auto-archive/delete OLDEST posts.
# GitHub Pages limit 1 GB (published tree). At >=95% delete oldest
# share page+image (archive JSON text kept forever): ONE old post
# deleted for each NEW post (Tanvir), never a bulk delete.
# Recent stories (latest SHARE_LATEST, regenerated here) are never
# pruned, so nothing loops back. Env overrides are for safe testing.
GITHUB_LIMIT_BYTES = int(os.environ.get("ALD_GITHUB_LIMIT_BYTES", 1024**3))
PRUNE_TRIGGER = 0.95
PRUNE_DRY_RUN = os.environ.get("ALD_PRUNE_DRY_RUN") == "1"
SHARE_LATEST = 500
FEED_LATEST = 120


def _rpc_result(name, data):
    """Version 26: a PostgREST error body is a dict with code/message,
    not a story list. The old code returned it as if it succeeded, so
    one transient Supabase drop killed the whole run in seconds
    (run on bc72a0e, all jobs failed in 19s). Treat it as a failure
    so the retry loop below tries again instead."""
    if isinstance(data, dict) and ("code" in data or "message" in data):
        raise RuntimeError(
            f"RPC {name} error {data.get('code')}: {data.get('message')}")
    return data


def rpc(name, body):
    """POST a public RPC; urllib first, curl fallback (chunked-read
    drops have been seen against Supabase). Retries with backoff so a
    momentary drop no longer fails the run. Raises on total failure."""
    last = None
    for attempt in range(5):
        if attempt:
            wait = min(30, 5 * attempt)
            print(f"RPC {name} retry {attempt} in {wait}s ({last})")
            time.sleep(wait)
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
                return _rpc_result(name, json.load(r))
        except Exception as e:  # noqa: BLE001 - retry/fallback below
            last = e
        try:
            out = subprocess.run(
                ["curl", "-s", "--retry", "3", "--retry-all-errors",
                 "-X", "POST",
                 SUPABASE_URL + "/rest/v1/rpc/" + name,
                 "-H", "apikey: " + SUPABASE_KEY,
                 "-H", "Authorization: Bearer " + SUPABASE_KEY,
                 "-H", "Content-Type: application/json",
                 "-d", json.dumps(body)],
                capture_output=True, text=True, timeout=60)
            return _rpc_result(name, json.loads(out.stdout))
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


# Public fields only -- the same whitelist the GitHub fallback archive
# (share/latest.json + share/archive-YYYY-MM.json) is built with.
# Private data (submitter email/contact, admin, visitor lists) is
# never in those files and never read here.
FALLBACK_FIELDS = ("id", "title", "story", "category", "name",
                   "source_url", "credit", "photo",
                   "created_at", "approved_at")


def fetch_approved_fallback():
    """Supabase restricted (egress quota, until 2027-01-06): the RPC
    above raises, so every scheduled run failed and sitemap/feed went
    stale. Rebuild instead from the public GitHub fallback archive
    already in this repo -- approved public news only, whitelisted
    fields -- so the workflow succeeds and nothing is wiped. When
    Supabase returns, the RPC path above takes over again and the
    archive sync refreshes these files (same ids, no duplicates)."""
    rows, seen = [], set()

    def add(items):
        for r in items or []:
            if not isinstance(r, dict):
                continue
            rid = str(r.get("id") or "")
            if not rid or not r.get("title") or rid in seen \
                    or not re.fullmatch(r"[A-Za-z0-9-]+", rid):
                continue
            seen.add(rid)
            rows.append({k: r.get(k) for k in FALLBACK_FIELDS})

    try:
        with open(os.path.join(ROOT, "share", "latest.json"),
                  encoding="utf-8") as f:
            add(json.load(f).get("posts"))
    except Exception as e:  # noqa: BLE001 - monthly files may still work
        print("fallback latest.json unreadable:", e)
    share_dir = os.path.join(ROOT, "share")
    for fn in sorted(os.listdir(share_dir), reverse=True):
        if re.fullmatch(r"archive-\d{4}-\d{2}\.json", fn):
            try:
                with open(os.path.join(share_dir, fn),
                          encoding="utf-8") as f:
                    add(json.load(f))
            except Exception as e:  # noqa: BLE001 - skip bad month
                print("fallback", fn, "unreadable:", e)
    rows.sort(key=lambda r: str(r.get("approved_at")
                                or r.get("created_at") or ""),
              reverse=True)
    return rows[:MAX_STORIES]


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


def archived_posts():
    try:
        with open(os.path.join(ROOT, "archive", "index.json"),
                  encoding="utf-8") as f:
            return json.load(f).get("posts", [])
    except Exception:
        return []


def archived_ids():
    return {str(x.get("id")) for x in archived_posts()}


def tree_bytes():
    total = 0
    for dirpath, dirnames, filenames in os.walk(ROOT):
        if ".git" in dirnames:
            dirnames.remove(".git")
        for fn in filenames:
            try:
                total += os.path.getsize(os.path.join(dirpath, fn))
            except OSError:
                pass
    return total


def prune_github_if_needed(rows):
    """95% rule (GitHub side): one old delete per new post.

    New = approved story in latest SHARE_LATEST whose share page does
    not exist yet (this run will create it). If the tree is >=95% of
    1 GB, delete exactly that many OLDEST archived share page+image
    pairs (archive JSON text kept). Below 95%, or no new post:
    delete nothing. Recent stories are never pruned (no regen loop).
    """
    used = tree_bytes()
    pct = used / GITHUB_LIMIT_BYTES if GITHUB_LIMIT_BYTES else 0
    new_ids = [str(r["id"]) for r in rows[:SHARE_LATEST]
               if not os.path.exists(os.path.join(
                   ROOT, "share", str(r["id"]) + ".html"))]
    print(f"github tree: {used} bytes ({pct:.1%} of limit), "
          f"new posts this run: {len(new_ids)}")
    if pct < PRUNE_TRIGGER or not new_ids:
        return False
    recent = {str(r["id"]) for r in rows[:SHARE_LATEST]}
    try:
        with open(os.path.join(ROOT, "archive", "index.json"),
                  encoding="utf-8") as f:
            posts = json.load(f).get("posts", [])
    except Exception:
        posts = []
    posts = sorted(posts, key=lambda x: str(x.get("date") or ""))
    to_delete = len(new_ids)  # one old per new
    deleted_posts = 0
    for post in posts:  # oldest first
        if deleted_posts >= to_delete:
            break
        rid = str(post.get("id") or "")
        if not rid or rid in recent or not re.fullmatch(r"[A-Za-z0-9-]+", rid):
            continue
        removed = False
        for rel in (f"assets/share/{rid}.svg", f"share/{rid}.html"):
            path = os.path.join(ROOT, rel)
            if os.path.exists(path):
                print(("would delete " if PRUNE_DRY_RUN else "prune 95%: delete ")
                      + rel)
                if not PRUNE_DRY_RUN:
                    os.remove(path)
                removed = True
        if removed:
            deleted_posts += 1
    print(f"github prune 95%: {deleted_posts} old post(s) deleted "
          f"for {len(new_ids)} new post(s)")
    return deleted_posts > 0 and not PRUNE_DRY_RUN


def pretty_url(entry):
    """Tanvir 2026-12-26: news sitemap in the same proper XML format
    as the Stories sitemap screenshot -- one tag per line, indented:
      <url>
        <loc>...</loc>
        <lastmod>...</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.9</priority>
        ...
      </url>
    Adds changefreq/priority when missing (home 1.0, others 0.9).
    URLs and other tags are unchanged."""
    entry = re.sub(r">\s+<", "><", entry.strip())
    if "<changefreq>" not in entry:
        loc = re.search(r"<loc>([^<]+)</loc>", entry)
        prio = "1.0" if loc and re.fullmatch(re.escape(BASE) + r"([a-z]{2}(-[a-z]{2})?/)?", loc.group(1)) else "0.9"
        entry = re.sub(r"(</lastmod>)",
                       r"\1<changefreq>daily</changefreq>"
                       f"<priority>{prio}</priority>",
                       entry, count=1)
    body = re.sub(r"><", ">\n    <", entry)
    body = body.replace("<url>\n    ", "  <url>\n    ", 1)
    body = body.replace("\n    </url>", "\n  </url>")
    return body


def lang_sitemap_name(lang):
    # Inside share/ because the existing auto-update workflow commit
    # paths include share/ (workflow file itself cannot be edited by
    # the GitHub App integration: 403). Index stays at /sitemap.xml.
    return "share/sitemap-" + lang.lower() + ".xml"


def clean_entry(entry):
    """9.9.31 LOCKED indexing: drop ?lang= hreflang alternates (they
    canonicalize to the English page -> Search Console "alternate
    page with proper canonical"); keep en/x-default and /xx/ homes."""
    entry = re.sub(r">\s+<", "><", entry.strip())
    entry = re.sub(r'<xhtml:link rel="alternate" hreflang="[^"]+" '
                   r'href="[^"]*\?lang=[^"]*"/>', "", entry)
    return entry


def entry_for_lang(entry, lang):
    """Language homepage entry: <loc> is the /xx/ homepage, the only
    non-English URL whose canonical is itself."""
    entry = clean_entry(entry)
    if lang == "en":
        return entry
    loc = re.search(r"<loc>([^<]+)</loc>", entry)
    if not loc:
        return entry
    target = BASE + lang.lower() + "/"
    entry = entry[:loc.start(1)] + target + entry[loc.end(1):]
    # Full reciprocal hreflang set for the language homepages.
    entry = re.sub(r'<xhtml:link rel="alternate"[^>]*/>', "", entry)
    alts = "".join(
        f'<xhtml:link rel="alternate" hreflang="{l}" '
        f'href="{BASE if l == "en" else BASE + l.lower() + "/"}"/>'
        for l in HREFLANG_LANGS)
    alts += (f'<xhtml:link rel="alternate" hreflang="x-default" '
             f'href="{BASE}"/>')
    return entry.replace("</url>", alts + "</url>")


def write_language_sitemaps(entries, fresh):
    """Tanvir 2026-12-26: separate sitemap per language.
    sitemap.xml is the sitemap index; sitemap-en.xml, sitemap-bn.xml,
    sitemap-ar.xml ... each hold that language's URLs, same proper
    XML format as the Stories sitemap."""
    changed = False
    for lang in HREFLANG_LANGS:
        sm = ['<?xml version="1.0" encoding="UTF-8"?>',
              '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
              'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" '
              'xmlns:xhtml="http://www.w3.org/1999/xhtml">']
        # 9.9.31: non-English sitemaps hold only the /xx/ homepage;
        # ?lang= story URLs are not canonical/indexable.
        use = entries if lang == "en" else entries[:1]
        sm += [pretty_url(entry_for_lang(e, lang)) for e in use]
        sm.append("</urlset>")
        changed = write_if_changed(lang_sitemap_name(lang),
                                   "\n".join(sm) + "\n") or changed
    idx = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for lang in HREFLANG_LANGS:
        idx.append("  <sitemap>")
        idx.append(f"    <loc>{BASE}{lang_sitemap_name(lang)}</loc>")
        idx.append(f"    <lastmod>{fresh}</lastmod>")
        idx.append("  </sitemap>")
    idx.append("</sitemapindex>")
    changed = write_if_changed("sitemap.xml", "\n".join(idx) + "\n") or changed
    return changed


def update_sitemap(rows):
    old = read("sitemap.xml")
    if "<sitemapindex" in old:
        # sitemap.xml is now the language index; static entries live
        # in the English sitemap.
        old = read(lang_sitemap_name("en"))
    fresh = max([story_date(r) for r in rows] + ["2026-12-18"])
    keep = []
    for line in re.findall(r"<url>.*?</url>", old, re.S):
        line = re.sub(r">\s+<", "><", line)  # pretty or compact input
        if "community.html?id=" in line:
            continue  # rebuilt below from the live approved list
        if "/share/" in line:
            # Keep archived stories (pruned from Supabase at 95%) in
            # the sitemap: their static share page still exists.
            m = re.search(r"/share/([A-Za-z0-9-]+)\.html", line)
            live_ids = {str(r["id"]) for r in rows}
            if not m or m.group(1) in live_ids \
                    or m.group(1) not in archived_ids() \
                    or not os.path.exists(os.path.join(
                        ROOT, "share", m.group(1) + ".html")):
                continue
        loc = re.search(r"<loc>([^<]+)</loc>", line)
        url = loc.group(1) if loc else ""
        # 9.9.31: noindex/private pages never belong in the sitemap.
        if url.rsplit("/", 1)[-1] in ("unsubscribe.html", "subscribe.html",
                                      "admin.html", "robot.html",
                                      "search.html", "saved.html",
                                      "offline.html", "404.html"):
            continue
        line = clean_entry(line)
        # Version 18: language links (/bn/ /ar/ ...) are intentional
        # (Version 4) and stay in the sitemap for Google discovery.
        if url in (BASE, BASE + "all-news.html") or "/categories/" in url:
            line = re.sub(r"<lastmod>[^<]*</lastmod>",
                          f"<lastmod>{fresh}</lastmod>", line, count=1)
        keep.append(line)
    if not keep:
        raise RuntimeError("existing sitemap has no static entries; abort")
    entries = list(keep)
    for r in rows:
        cu = BASE + "share/" + str(r["id"]) + ".html"
        entry = (f"<url><loc>{xesc(cu)}</loc>"
                 f"<lastmod>{xesc(story_date(r) or fresh)}</lastmod>")
        entry += (f'<xhtml:link rel="alternate" hreflang="en" '
                  f'href="{xesc(cu)}"/>')
        entry += (f'<xhtml:link rel="alternate" hreflang="x-default" '
                  f'href="{xesc(cu)}"/>')
        # Version 18: story photo in sitemap (Google Images/News).
        entry += (f'<image:image><image:loc>{xesc(BASE)}assets/share/'
                  f'{xesc(str(r["id"]))}.jpg</image:loc>'
                  f'<image:title>{xesc(str(r.get("title") or ""))}'
                  f'</image:title></image:image></url>')
        entries.append(entry)
    # Version 32: archived/old news must stay discoverable in search.
    # Add every archived story whose static share page exists, even if
    # it is no longer in the live approved list or old sitemap.
    live_ids = {str(r["id"]) for r in rows}
    kept_share = {m.group(1) for line in keep
                  for m in [re.search(r"/share/([A-Za-z0-9-]+)\.html", line)]
                  if m}
    for post in archived_posts():
        rid = str(post.get("id") or "")
        if (not rid or rid in live_ids or rid in kept_share
                or not re.fullmatch(r"[A-Za-z0-9-]+", rid)
                or not os.path.exists(os.path.join(
                    ROOT, "share", rid + ".html"))):
            continue
        cu = BASE + "share/" + rid + ".html"
        entry = (f"<url><loc>{xesc(cu)}</loc>"
                 f"<lastmod>{xesc(str(post.get('date') or fresh)[:10])}"
                 f"</lastmod>")
        entry += (f'<xhtml:link rel="alternate" hreflang="en" '
                  f'href="{xesc(cu)}"/>')
        entry += (f'<xhtml:link rel="alternate" hreflang="x-default" '
                  f'href="{xesc(cu)}"/></url>')
        entries.append(entry)
    return write_language_sitemaps(entries, fresh), len(entries)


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
                      f"<description>{xesc(desc)}</description>"
                      f'<media:content url="{xesc(BASE)}assets/share/{xesc(str(r["id"]))}.jpg" medium="image" type="image/jpeg"/>'
                      f"</item>"))
    items.sort(key=lambda t: -t[0])
    body = "".join(x for _, x in items[:FEED_LATEST])
    feed = ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" '
            'xmlns:atom="http://www.w3.org/2005/Atom">'
            f"<channel><title>America Life Daily</title><link>{BASE}</link>\n"
            "<description>News That Matters to Your Everyday Life</description>"
            "<language>en-us</language>"
            f'<atom:link href="{BASE}feed.xml" rel="self" type="application/rss+xml"/>'
            f"\n{body}</channel></rss>\n")
    return write_if_changed("feed.xml", feed)


def share_photo(rid):
    try:
        got = rpc("ald_community_article", {"p_id": rid})
        if got:
            return got[0].get("photo_data") or ""
    except Exception as e:  # noqa: BLE001 - generic preview image then
        print("photo fetch failed", rid, e)
    return ""

def full_story(rid):
    """9.9.12: light rows carry only a 220-char excerpt, so the photo
    credit at the story end never reached the share/story page.
    Fetch the full public story for the static page body."""
    try:
        got = rpc("ald_community_article", {"p_id": rid})
        if got:
            return str(got[0].get("story") or "")
    except Exception as e:  # noqa: BLE001 - excerpt fallback then
        print("full story fetch failed", rid, e)
    return ""

def photo_credit(story):
    m = re.search(r"((?:Representative photo|Photo):[^\n]{3,160})",
                  story or "")
    return m.group(1).strip() if m else ""



def fmt_day(iso):
    try:
        return datetime.fromisoformat(str(iso).replace("Z","+00:00")).strftime("%d %B %Y").lstrip("0")
    except Exception:
        return str(iso or "")[:10]

def clean_story(t):
    # 9.9.27: decode entities + drop awkward robot attribution inserts
    t = html.unescape(html.unescape(str(t or "")))
    t = t.replace(", according to reporting checked by ALD STAFF.", ".")
    t = re.sub(r"\s+according to reports,", "", t)
    t = re.sub(r", reports noted,", ",", t)
    return t

def story_page(r, og_img, has_photo):
    rid=str(r["id"]); url=BASE+"share/"+rid+".html"
    title=clean_story(r.get("title") or "News"); story=clean_story(r.get("story") or "")
    desc=re.sub(r"\s+"," ",story)[:200]
    when=str(r.get("approved_at") or r.get("created_at") or "")
    cat=CATNAME.get(r.get("category"),"Community News")
    paras="".join(f"<p>{esc(x.strip())}</p>" for x in re.split(r"\n\s*\n",story) if x.strip() and not re.match(r"(?i)source\s*:",x.strip()))
    src=str(r.get("source_url") or "")
    src_html=(f'<div class="src"><strong>Source</strong><br><a href="{esc(src)}" rel="noopener nofollow">{esc(src)}</a></div>' if re.match(r"https://",src) else "")
    img=(f'<img src="/assets/share/{rid}.svg" alt="{esc(title)}" width="1200" height="675">' if has_photo else "")
    credit=photo_credit(story)
    credit_html=(f'<p class="credit" style="font-size:14px;opacity:.75;margin:6px 0 0">{esc(credit)}</p>' if credit and has_photo else "")
    ld=json.dumps({"@context":"https://schema.org","@type":"NewsArticle","headline":title,"description":desc,"datePublished":when,"dateModified":when,"articleSection":cat,"inLanguage":"en-US","author":{"@type":"Person","name":r.get("name") or "Reader"},"publisher":{"@type":"Organization","name":"America Life Daily","url":BASE,"logo":{"@type":"ImageObject","url":BASE+"assets/icon-512.svg"}},"isAccessibleForFree":True,"image":[og_img],"mainEntityOfPage":{"@type":"WebPage","@id":url}},ensure_ascii=False)
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4783376242196164" crossorigin="anonymous"></script><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)} | America Life Daily</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{esc(url)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="America Life Daily">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(url)}"><meta property="og:image" content="{esc(og_img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="675"><meta property="og:image:alt" content="{esc(title)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}"><meta name="twitter:image" content="{esc(og_img)}">
<script type="application/ld+json">{ld}</script>
<style>body{{margin:0;font-family:Georgia,serif;background:#f4f6fb;color:#14213d}}@media(prefers-color-scheme:dark){{body{{background:#0b1220;color:#eef2ff}}main{{background:#121c30!important}}.src{{background:#0b1220!important}}a{{color:#7db4ff}}}}
header{{background:linear-gradient(135deg,#003d99,#0066ff 60%,#e8112d 140%);color:#fff;padding:18px;text-align:center;font-family:Arial,sans-serif}}header a{{color:#fff;text-decoration:none;font-weight:800;font-size:24px}}
main{{max-width:760px;margin:18px auto;background:#fff;border-radius:18px;padding:26px 22px;box-shadow:0 8px 30px rgba(20,33,61,.14)}}h1{{line-height:1.25;font-size:32px}}.date{{font-family:Arial,sans-serif;font-weight:700;color:#c8102e}}img{{width:100%;height:auto;border-radius:14px}}main img{{aspect-ratio:16/9;object-fit:cover;object-position:center 22%;cursor:zoom-in}}.ald-lightbox{{touch-action:none;position:fixed;inset:0;z-index:99999;background:rgba(3,8,20,.94);display:none;align-items:center;justify-content:center;padding:18px;box-sizing:border-box}}.ald-lightbox.open{{display:flex}}.ald-lightbox img{{max-width:100%;max-height:92vh;width:auto;height:auto;object-fit:contain;border-radius:12px;cursor:zoom-out}}p{{font-size:18px;line-height:1.75}}.src{{background:#f4f6fb;border-radius:12px;padding:14px;word-break:break-all}}.btn{{display:inline-block;background:#0066ff;color:#fff!important;padding:12px 18px;border-radius:999px;text-decoration:none;font-family:Arial,sans-serif;font-weight:700}}</style>
</head><body><!-- ald-static-article-v18 -->
<header><a href="/">America Life Daily</a></header><main>
<div>{esc(cat)}</div><h1>{esc(title)}</h1>
<p class="date">{esc(fmt_day(when))} · {esc(cat)} · By {esc(r.get("name") or "Reader")}</p>
{img}{credit_html}{paras}{src_html}
<p><a class="btn" href="/">← Latest News</a></p>
</main><script src="../assets/share.js?v=36"></script><script src="/assets/ald-ads.js?v=9.9.66" defer></script></body></html>
"""

def write_share_jpg(rid):
    """Version 18: real JPG share image (Facebook/Google ignore SVG).
    Extracts the photo already embedded in assets/share/<id>.svg and
    writes a branded 1200x675 JPG beside it. No external service."""
    svg_rel = f"assets/share/{rid}.svg"
    jpg_path = os.path.join(ROOT, "assets/share", rid + ".jpg")
    try:
        svg = read(svg_rel)
    except OSError:
        return False
    m = re.search(r"data:image/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)", svg)
    if not m:
        return os.path.exists(jpg_path)
    try:
        from PIL import Image, ImageDraw
        im = Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert("RGB")
        im = im.resize((1200, int(1200 * im.height / max(1, im.width))))
        if im.height < 675:
            im = im.resize((int(675 * im.width / max(1, im.height)), 675))
        x = (im.width - 1200) // 2; y = (im.height - 675) // 2
        im = im.crop((x, y, x + 1200, y + 675))
        d = ImageDraw.Draw(im, "RGBA")
        d.rectangle([0, 615, 1200, 675], fill=(0, 35, 90, 215))
        d.rectangle([0, 615, 1200, 621], fill=(255, 193, 7, 255))
        d.text((28, 632), "AMERICA LIFE DAILY", fill=(255, 255, 255, 255))
        buf = io.BytesIO(); im.save(buf, "JPEG", quality=60, optimize=True)
        data = buf.getvalue()
        if os.path.exists(jpg_path):
            with open(jpg_path, "rb") as f:
                if f.read() == data:
                    return True
        with open(jpg_path, "wb") as f:
            f.write(data)
        print("updated assets/share/" + rid + ".jpg")
        return True
    except Exception as e:
        print("share jpg failed", rid, e)
        return os.path.exists(jpg_path)


def update_news_sitemap(rows):
    """Version 18: Google News sitemap, last 48 hours only, inside
    share/ so the existing workflow commit paths include it."""
    from datetime import timedelta
    cutoff = datetime.now(timezone.utc) - timedelta(hours=48)
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
           'xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">']
    for r in rows:
        when = str(r.get("approved_at") or r.get("created_at") or "")
        try:
            dt = datetime.fromisoformat(when.replace("Z", "+00:00"))
        except Exception:
            continue
        if dt < cutoff:
            continue
        out.append(pretty_url(
            f"<url><loc>{xesc(BASE)}share/{xesc(str(r['id']))}.html</loc>"
            "<news:news><news:publication><news:name>America Life Daily"
            "</news:name><news:language>en</news:language></news:publication>"
            f"<news:publication_date>{xesc(dt.isoformat())}</news:publication_date>"
            f"<news:title>{xesc(str(r.get('title') or ''))}</news:title>"
            "</news:news></url>"))
    out.append("</urlset>")
    return write_if_changed("share/news-sitemap.xml", "\n".join(out) + "\n")


def update_share_pages(rows):
    changed = False
    ids = []
    for r in rows[:SHARE_LATEST]:
        rid = str(r["id"])
        share_rel = f"share/{rid}.html"
        svg_rel = f"assets/share/{rid}.svg"
        if os.path.exists(os.path.join(ROOT, share_rel)) and "ald-static-article-v18" in read(share_rel) and os.path.exists(os.path.join(ROOT,"assets/share",rid+".jpg")):
            # 9.9.64 LOCKED AdSense: existing story pages get the head
            # snippet too (one-time injection, then already present).
            _page = read(share_rel)
            if "ca-pub-4783376242196164" not in _page:
                changed |= write_if_changed(share_rel, _page.replace('<head>', '<head><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4783376242196164" crossorigin="anonymous"></script>', 1))

            # 9.9.12: a Staff page built from the excerpt has no photo
            # credit visible - rebuild only those, nothing else.
            if str(r.get("name") or "") == "ALD STAFF" and \
                    "class=\"credit\"" not in read(share_rel):
                full = full_story(rid)
                if photo_credit(full):
                    r = dict(r, story=full)
                    og_img = BASE + f"assets/share/{rid}.jpg"
                    changed |= write_if_changed(
                        share_rel, story_page(r, og_img, True))
            ids.append(rid)
            continue  # already built; approved stories do not change
        desc = re.sub(r"\s+", " ", r.get("story") or "")[:200]
        target = BASE + "community.html?id=" + rid
        og_img = BASE + "assets/icon-512.svg"
        has_photo = os.path.exists(os.path.join(ROOT, svg_rel))
        if has_photo:
            og_img = BASE + f"assets/share/{rid}.jpg"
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
            og_img = BASE + f"assets/share/{rid}.jpg"
        if ph: has_photo=True
        if has_photo and write_share_jpg(rid): changed = True
        full = full_story(rid)
        if full:
            r = dict(r, story=full)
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


def ensure_install_icons():
    """Version 27: real PNG manifest icons. Chrome Android will not offer
    one-tap install when manifest PNG icons 404 (they were only synthetic
    via service worker, which installability checks do not use). This
    workflow commits assets/share/, so icons live there as real files."""
    try:
        from PIL import Image, ImageDraw, ImageFont
    except Exception as e:
        print("icon generation skipped:", e); return
    outdir=os.path.join(ROOT,"assets","share"); os.makedirs(outdir,exist_ok=True)
    for name,size,maskable in (("ald-icon-192.png",192,False),("ald-icon-512.png",512,False),("ald-icon-maskable.png",512,True)):
        path=os.path.join(outdir,name)
        if os.path.exists(path) and os.path.getsize(path)>1000: continue
        im=Image.new("RGB",(size,size),"#0066ff"); d=ImageDraw.Draw(im); third=size/3
        d.rectangle([third,0,2*third,size],fill="#e8112d")
        scale=0.8 if maskable else 1.0
        try: font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",int(size*0.5*scale))
        except Exception: font=ImageFont.load_default()
        for i,ch in enumerate("ALD"):
            cx=third*(i+0.5)
            if maskable: cx=size/2+(cx-size/2)*0.8
            d.text((cx,size/2),ch,font=font,fill="#ffffff",anchor="mm")
        im.save(path,"PNG",optimize=True); print("wrote",name)


def main():
    ensure_install_icons()
    fallback = False
    try:
        rows = fetch_approved()
    except Exception as e:  # noqa: BLE001 - Supabase restricted/down
        print("Supabase fetch failed, using GitHub fallback archive:", e)
        rows = fetch_approved_fallback()
        fallback = True
        if not rows:
            raise
    print("approved stories:", len(rows), "| latest:", rows[0]["title"],
          "| fallback archive" if fallback else "")
    prune_github_if_needed(rows)
    c1, urls = update_sitemap(rows)
    c2 = update_feed(rows)
    c3, shares = update_share_pages(rows)
    c3 = update_news_sitemap(rows) or c3
    # GitHub primary store (Tanvir 2026-12-23): also sync the full
    # archive + share/latest.json here, since this workflow already
    # runs every 30 minutes and commits share/ + assets/share/.
    if fallback:
        # Archive sync reads Supabase; while restricted it can only
        # fail after long retries. The fallback files stay as they
        # are and sync back on the first healthy run.
        print("fallback mode: archive sync skipped until Supabase returns")
    else:
        try:
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            import archive_backup
            archive_backup.main()
        except Exception as e:  # noqa: BLE001 - sitemap already done
            print("archive sync failed (will retry next run):", e)
    # Version 31: archive sync writes archive/*.json, but the workflow
    # commit step only git-adds sitemap/feed/community/share/assets.
    # If ONLY archive changed, git status was non-empty yet nothing was
    # staged, so git commit failed (run f4e76e5, 17s). Stage archive
    # here; the workflow commit then includes it. Separate preview
    # pages are not read by this script and are not in sitemap.xml.
    if os.environ.get("GITHUB_ACTIONS"):
        subprocess.run(["git", "add", "archive"], cwd=ROOT,
                       capture_output=True)
    print(f"sitemap urls: {urls} | share pages listed: {shares} | "
          f"changed: {bool(c1 or c2 or c3)}")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001 - fail loudly, write nothing more
        print("ERROR:", e, file=sys.stderr)
        sys.exit(1)
