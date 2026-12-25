#!/usr/bin/env python3
import indexnow_ping as S
xml = ("<url><loc>https://americalifedaily.online/share/a.html</loc></url>"
       "<url><loc>https://americalifedaily.online/share/a.html</loc></url>"
       "<url><loc>https://evil.example/x</loc></url>"
       "<url><loc>https://americalifedaily.online/share/b.html</loc></url>")
assert S.news_urls(xml) == ["https://americalifedaily.online/share/a.html",
                            "https://americalifedaily.online/share/b.html"]
print("PASS IndexNow urls deduped, own host only")
p = S.payload("abc123", S.news_urls(xml))
assert p["host"] == "americalifedaily.online" and p["keyLocation"].endswith("/abc123.txt")
print("PASS IndexNow payload shape")
sent = []
assert S.ping("abc123", p["urlList"], opener=lambda r: sent.append(r.full_url) or 200) == 200
assert sent == ["https://api.indexnow.org/indexnow"]
print("PASS IndexNow ping endpoint")
line = ('<url><loc>https://americalifedaily.online/</loc>'
        '<xhtml:link rel="alternate" hreflang="en" href="https://americalifedaily.online/"/>'
        '<xhtml:link rel="alternate" hreflang="en" href="https://americalifedaily.online/"/>'
        '<xhtml:link rel="alternate" hreflang="bn" href="https://americalifedaily.online/bn/"/></url>')
fixed = S.dedupe_hreflang(line)
assert fixed.count('hreflang="en"') == 1 and fixed.count('hreflang="bn"') == 1
print("PASS duplicate hreflang cleaned")
robots = open("robots.txt").read()
assert robots.count("Sitemap:") == 2 and "news-sitemap.xml" in robots
print("PASS robots lists main + Google News sitemaps")
print("ALL PASS")
