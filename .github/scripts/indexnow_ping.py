#!/usr/bin/env python3
"""ALD SEO (Version 46 preview): IndexNow instant ping.

Free protocol used by Bing/Yandex (not Google): when new stories are
published, ping their URLs so those search engines crawl them fast
instead of waiting. The key is public by design (it also lives in a
/<key>.txt file on the site). Dry-run by default; --live sends.
On live approval: key file moves to site root, this script runs after
the sitemap update workflow. No personal data, only public story URLs.
Google ranking/indexing is Google's decision - no guarantee.
"""
import json, re, sys, urllib.request

HOST = "americalifedaily.online"
BASE = f"https://{HOST}/"

def read_key():
    for path in ("preview/seo/INDEXNOW-KEY.txt", "INDEXNOW-KEY.txt",
                 ".github/scripts/INDEXNOW-KEY.txt"):
        try:
            return open(path).read().strip()
        except Exception:
            continue
    return ""

def news_urls(xml_text, limit=100):
    urls = re.findall(r"<loc>(https://americalifedaily\.online/[^<]+)</loc>", xml_text or "")
    seen, out = set(), []
    for u in urls:
        if u not in seen:
            seen.add(u); out.append(u)
        if len(out) >= limit:
            break
    return out

def payload(key, urls):
    return {"host": HOST, "key": key,
            "keyLocation": f"{BASE}{key}.txt", "urlList": urls}

def ping(key, urls, opener=None):
    if not key or not urls:
        return 0
    req = urllib.request.Request(
        "https://api.indexnow.org/indexnow",
        data=json.dumps(payload(key, urls)).encode(),
        headers={"Content-Type": "application/json; charset=utf-8"})
    if opener:
        return opener(req)
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.status

def dedupe_hreflang(line):
    """Remove duplicate hreflang alternates from one sitemap <url> line
    (live sitemap homepage entry repeats hreflang=en). Keep first."""
    seen = set()
    def keep(m):
        lang = m.group(1)
        if lang in seen:
            return ""
        seen.add(lang)
        return m.group(0)
    return re.sub(r'<xhtml:link rel="alternate" hreflang="([^"]+)"[^>]*/>', keep, line)

if __name__ == "__main__":
    key = read_key()
    try:
        xml = urllib.request.urlopen(BASE + "share/news-sitemap.xml", timeout=20).read().decode("utf-8", "replace")
    except Exception:
        xml = ""
    urls = news_urls(xml)
    if "--live" in sys.argv:
        print("IndexNow status", ping(key, urls), "urls", len(urls))
    else:
        print(f"IndexNow dry-run: {len(urls)} news urls ready, key set={bool(key)}")
