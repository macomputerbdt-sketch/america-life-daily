# Version 46 SEO - live steps (only after owner says live)
1. robots.txt: use preview/seo/robots.txt (both sitemaps). Also fix
   build.py robots line so regeneration keeps the news sitemap.
2. IndexNow: move preview/seo/<key>.txt to site root /<key>.txt, run
   indexnow_ping.py --live after each sitemap update (workflow step).
   Helps Bing/Yandex crawl new stories fast. Google does not use it.
3. Sitemap: apply dedupe_hreflang() to kept static lines in
   update_sitemap.py (homepage entry repeats hreflang=en).
4. Google: resubmit sitemap.xml + share/news-sitemap.xml in Search
   Console; Publisher Center submission is a separate owner-approved
   step. Ranking/top position is Google's decision - NO guarantee.
   What helps most: original stories, fast pages, trusted sources,
   steady publishing, real readers sharing.
