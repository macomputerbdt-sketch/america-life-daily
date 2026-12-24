#!/usr/bin/env python3
"""ALD Robot - America Life Daily review robot (Version 41.1 preview).

Name: ALD Robot. Every decision it makes is recorded in Admin as
decided_by = "ALD Robot" (Review by ALD Robot), never as Muse review.

Runs WITHOUT Muse: a scheduled GitHub Actions job calls this script.
Safety model - the robot only decides when it is sure:
  APPROVE  trusted source, source page reachable, story matches the source,
           written in own words (not copied), not a duplicate, no spam,
           no personal data, photo credited / free-license or no photo.
  REJECT   clear spam/ad, personal data, duplicate of published news,
           copied text, or no source link at all. Always with a reason.
  HOLD     anything uncertain stays PENDING for a human/Muse check.
           The robot never guesses an approval.

Fake-news training (41.1): lookalike trusted-brand domains and known hoax
claims are rejected; clickbait, extraordinary claims, fabricated-looking
quotes, numbers/dates that do not match the source, title/body mismatch,
title/source contradictions, homepage-only source links, shortener/IP
sources and bot-wall source pages are held for a human check.

Copyright training (41.1): long verbatim runs and high copied-phrase ratios
are rejected even inside a longer story; exact copied headlines, over-long
quotes, copyright notices, lyrics/book text, agency/stock/social-media/
"image from Google" photos and photo credits with no licence/permission
are held. A bare "Photo: <name>" is NOT proof of permission.

Bug detection (41.1): malformed submissions (missing/wrong-type fields,
HTML/script injection, javascript:/credential URLs, mojibake/control
characters, repeated-word/sentence stuffing, future-dated submissions),
broken source links (404/410 named in the hold reason), duplicate pending
items in one batch, and per-item errors are caught and held/logged instead
of crashing or approving. Each run also checks the site itself (home,
community, submit, sitemap, feed) and logs any page that is down/broken.

Limits (honest): rules cannot prove a story is true, cannot judge photo
ownership, and cannot read meaning like a person. That is why uncertain
items are held, never approved.

Secrets: review token only from env ALD_REVIEW_TOKEN (GitHub Secret).
Never logged. Logs print counts + reason codes only - never titles,
names, emails or story text (the repo and its logs are public).
Default is DRY-RUN: set ALD_ROBOT_LIVE=1 to actually decide.
"""
import json, os, re, sys, urllib.request, urllib.parse, urllib.error
from datetime import date, datetime, timezone
from difflib import SequenceMatcher

SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://rvbtvnmmztkggtbamxsh.supabase.co")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo")  # publishable, public by design
TOKEN = os.environ.get("ALD_REVIEW_TOKEN", "")
LIVE = os.environ.get("ALD_ROBOT_LIVE") == "1"
MAX_PER_RUN = 10
ROBOT_NAME = "ALD Robot"  # shown in Admin as who reviewed/decided

TRUSTED = {
    "reuters.com", "apnews.com", "bbc.com", "bbc.co.uk", "aljazeera.com",
    "dw.com", "euronews.com", "cbc.ca", "canada.ca", "whitehouse.gov",
    "congress.gov", "ssa.gov", "irs.gov", "dol.gov", "census.gov",
    "weather.gov", "noaa.gov", "cpsc.gov", "fda.gov", "ftc.gov",
    "un.org", "who.int", "imf.org", "worldbank.org", "europa.eu",
    "bundesregierung.de", "nhk.or.jp", "yna.co.kr", "theguardian.com",
    "npr.org", "usatoday.com", "abcnews.go.com", "cbsnews.com",
    "nbcnews.com", "pbs.org", "statcan.gc.ca", "gov.uk", "cdc.gov",
    "bls.gov", "federalregister.gov", "supremecourt.gov",
}
CATEGORIES = {"money", "jobs", "weather", "health", "consumer", "world",
              "others", "money & benefits", "jobs & immigration",
              "weather & health", "consumer alerts", "top headlines"}
SPAM = ["casino", "betting", "viagra", "crypto giveaway", "earn money fast",
        "work from home and earn", "click here to buy", "limited offer buy",
        "free iphone", "lottery winner", "send bitcoin", "investment guaranteed"]
PHOTO_OK = ["wikimedia", "public domain", "cc by", "cc0", "creative commons",
            "unsplash", "pexels", "pixabay", "own photo", "my photo",
            "photo by me", "with permission", "used with permission",
            "permission granted", "free to use", "royalty-free",
            "royalty free"]
PHOTO_RISK = ["image from google", "photo from google", "from facebook",
              "from instagram", "from twitter", "screenshot from",
              "watermark", "stock photo preview", "bbc photo",
              "cnn photo", "photo: reuters", "photo: ap", "photo: afp",
              "image credit: getty"]
COPY_RISK = ["all rights reserved", "\u00a9", "copyrighted material",
             "lyrics:", "full lyrics", "chapter one", "reproduced from",
             "originally published in", "subscribe to read the full"]
BRAND_TOKENS = ["reuters", "apnews", "bbc", "aljazeera", "cnn", "foxnews",
                "nytimes", "washingtonpost", "theguardian", "usatoday"]
SHORTENERS = {"bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "rb.gy",
              "shorturl.at", "is.gd", "buff.ly"}
CLICKBAIT = ["you won't believe", "you wont believe", "shocking truth",
             "secret they don't want", "doctors hate", "miracle cure",
             "100% guaranteed", "what happens next", "will shock you",
             "mainstream media won't", "they are hiding", "wake up people"]
HOAX = ["5g causes", "microchip in the vaccine", "vaccine microchip",
        "flat earth proof", "chemtrails are", "bill gates microchip",
        "free stimulus for everyone click", "cures cancer in 3 days",
        "drink bleach", "moon landing was faked"]
DEBUNK = ["false claim", "fact check", "debunk", "myth", "no evidence",
          "not true", "hoax"]
EXTRAORDINARY = ["alien", "ufo", "miracle", "resurrected", "time travel",
                 "nuclear war", "world war", "assassinated", "coup",
                 "pandemic declared", "free money for everyone"]
BOTWALL = ["enable javascript", "are you a robot", "verify you are human",
           "captcha", "subscribe to continue", "access denied"]
AGENCY_PHOTO = ["getty images", "getty", "associated press photo",
                "ap photo", "afp photo", "reuters photo", "epa photo",
                "shutterstock", "alamy"]
ANTONYMS = [("dead", "alive"), ("dies", "alive"), ("killed", "survived"),
            ("wins", "loses"), ("won", "lost"), ("raises", "cuts"),
            ("increases", "decreases"), ("banned", "allowed"),
            ("arrested", "released"), ("guilty", "innocent")]
STOP = set("the a an and or of to in on for with as at by from is are was were "
           "be been it its this that after before over under new says said".split())

def words(t):
    return [w for w in re.findall(r"[a-z0-9]+", (t or "").lower()) if w not in STOP and len(w) > 2]

def norm_url(u):
    try:
        p = urllib.parse.urlparse(u or "")
        return (p.netloc.lower().removeprefix("www.") + p.path.rstrip("/")).lower()
    except Exception:
        return ""

def host_of(u):
    try:
        return urllib.parse.urlparse(u or "").netloc.lower().removeprefix("www.")
    except Exception:
        return ""

def trusted_host(h):
    return any(h == d or h.endswith("." + d) for d in TRUSTED)

def rpc(name, payload):
    req = urllib.request.Request(
        f"{SUPABASE_URL}/rest/v1/rpc/{name}",
        data=json.dumps(payload).encode(),
        headers={"apikey": SUPABASE_KEY, "Authorization": f"Bearer {SUPABASE_KEY}",
                 "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read() or b"null")

def fetch_source(url):
    """Return (text, http_status). Only trusted https hosts (no SSRF)."""
    if not url.startswith("https://") or not trusted_host(host_of(url)):
        return None, None
    req = urllib.request.Request(url, headers={"User-Agent": "ALD-Robot/1.1 (America Life Daily)"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            if r.status != 200 or not r.geturl().startswith("https://") \
                    or not trusted_host(host_of(r.geturl())):
                return None, r.status  # redirect left trusted source
            ctype = (r.headers.get("Content-Type") or "").lower()
            if ctype and "text/html" not in ctype and "text/plain" not in ctype:
                return None, r.status  # not a readable article page (bug)
            raw = r.read(600_000).decode("utf-8", "ignore")
    except urllib.error.HTTPError as e:
        return None, e.code  # 404/410 = broken source link
    except Exception:
        return None, None
    raw = re.sub(r"(?is)<(script|style|noscript).*?</\1>", " ", raw)
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", raw)), 200

def fetch_source_text(url):
    return fetch_source(url)[0]

SITE_PAGES = ["https://americalifedaily.online/",
              "https://americalifedaily.online/community.html",
              "https://americalifedaily.online/submit.html",
              "https://americalifedaily.online/sitemap.xml",
              "https://americalifedaily.online/feed.xml"]

def check_site_bugs(fetch=None):
    """Return list of broken site pages (empty = healthy). Log-only."""
    bugs = []
    for url in SITE_PAGES:
        try:
            if fetch is not None:
                status, body = fetch(url)
            else:
                req = urllib.request.Request(url, headers={"User-Agent": "ALD-Robot/1.1 (America Life Daily)"})
                with urllib.request.urlopen(req, timeout=20) as r:
                    status, body = r.status, r.read(200_000).decode("utf-8", "ignore")
        except Exception:
            bugs.append(url + " unreachable")
            continue
        if status != 200:
            bugs.append(f"{url} HTTP {status}")
        elif url.endswith(".online/") and "America Life Daily" not in body:
            bugs.append(url + " missing site name (broken homepage)")
    return bugs

def shingles(ws, n=8):
    return {" ".join(ws[i:i + n]) for i in range(max(0, len(ws) - n + 1))}

def numbers_in(t):
    out = set()
    for n in re.findall(r"\$?\d[\d,]*(?:\.\d+)?%?", t or ""):
        n = n.replace(",", "").lstrip("$").rstrip("%")
        if re.fullmatch(r"(19|20)\d\d", n):
            continue  # years handled separately
        out.add(n[:-2] if n.endswith(".0") else n)
    return out

def quoted_spans(t):
    spans = re.findall(r'["\u201c]([^"\u201d]{20,})["\u201d]', t or "")
    return [q for q in spans if len(words(q)) >= 4]

def red_flags(title, story):
    low = (title + " " + story).lower()
    flags = [c for c in CLICKBAIT if c in low]
    if title.count("!") >= 2 or title.count("?") >= 2:
        flags.append("excessive punctuation")
    letters = [c for c in title if c.isalpha()]
    if len(letters) > 20 and sum(c.isupper() for c in letters) / len(letters) > 0.7:
        flags.append("all-caps headline")
    return flags

def judge(sub, approved, source_text="__FETCH__", source_status=None):
    """Return (verdict, reason). verdict: approve / reject / hold."""
    if not isinstance(sub, dict) or not all(
            isinstance(sub.get(k), str) for k in ("title", "story", "source_url")):
        return "hold", "Bug: malformed submission fields"
    title = sub["title"].strip()
    story = sub["story"].strip()
    source = sub["source_url"].strip()
    low = (title + " " + story).lower()
    # --- bug / broken-submission detection ---
    if re.search(r"<\s*(script|iframe|img|a)\b|javascript:|onerror\s*=", low):
        return "reject", "Bug: HTML/script code in the submission"
    if " " in source or "@" in urllib.parse.urlparse(source).netloc:
        return "hold", "Bug: broken source link"
    if (title + story).count("\ufffd") >= 3 or "\u00c3\u00a9" in (title + story) \
            or re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", title + story):
        return "hold", "Bug: broken text encoding"
    _ws = words(story)
    if len(_ws) >= 30 and max(_ws.count(w) for w in set(_ws)) / len(_ws) > 0.30:
        return "hold", "Bug: repeated-word stuffing"
    _sent = [x.strip().lower() for x in re.split(r"[.!?]+", story) if len(x.strip()) > 30]
    if _sent and max(_sent.count(x) for x in set(_sent)) >= 4:
        return "hold", "Bug: same sentence repeated"
    _created = sub.get("created_at")
    if _created:
        try:
            _when = datetime.fromisoformat(str(_created).replace("Z", "+00:00"))
            if _when.tzinfo is None:
                _when = _when.replace(tzinfo=timezone.utc)
            if (_when - datetime.now(timezone.utc)).days > 1:
                return "hold", "Bug: future-dated submission"
        except ValueError:
            return "hold", "Bug: broken submission date"

    if re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", story) or \
       re.search(r"(\+?\d[\d\s-]{8,}\d)", story) or \
       re.search(r"\b\d{1,5}\s+[A-Z][a-z]+\s+(Street|St|Avenue|Ave|Road|Rd)\b", story):
        return "reject", "Personal contact details in the story"
    if any(s in low for s in SPAM) or low.count("http") > 3:
        return "reject", "Spam or advertising"
    if not source:
        return "reject", "No trusted source link"
    if len(title) < 15 or len(story) < 250:
        return "hold", "Too short to verify safely"
    if (sub.get("category") or "").strip().lower() not in CATEGORIES:
        return "hold", "Unknown category"

    # Duplicate of already-published news (same source, or same core title).
    for a in approved:
        if norm_url(source) and norm_url(source) == norm_url(a.get("source_url")):
            return "reject", "Duplicate of already-published story"
        if SequenceMatcher(None, title.lower(), (a.get("title") or "").lower()).ratio() >= 0.82:
            return "reject", "Duplicate of already-published story"
        other = a.get("story") or a.get("excerpt") or ""
        if other:
            mine, theirs = set(words(story)), set(words(other))
            if mine and theirs and len(mine & theirs) / min(len(mine), len(theirs)) >= 0.65:
                return "reject", "Duplicate of already-published story"

    host = host_of(source)
    if not trusted_host(host) and (host.startswith("xn--") or ".xn--" in host
            or any(b in host for b in BRAND_TOKENS)):
        return "reject", "Fake lookalike source domain"
    if any(h in low for h in HOAX) and not any(d in low for d in DEBUNK):
        return "reject", "Known hoax claim"
    if any(c in low for c in COPY_RISK):
        return "hold", "Possible copied/copyrighted text - needs human check"
    if len(red_flags(title, story)) >= 2:
        return "hold", "Clickbait red flags - needs human check"
    years = [int(y) for y in re.findall(r"\b(19\d\d|20\d\d)\b", title)]
    if years and max(years) < date.today().year - 1:
        return "hold", "Old-dated story - may be recycled news"
    if not source.startswith("https://") or host in SHORTENERS \
            or re.fullmatch(r"[\d.]+", host or ""):
        return "hold", "Source link hides the real source"
    segs = [x for x in urllib.parse.urlparse(source).path.split("/") if x]
    if not segs or (len(segs) == 1 and segs[0].lower() in
                    {"news", "world", "home", "index.html", "latest"}):
        return "hold", "Source link is not a specific article"
    if not trusted_host(host):
        return "hold", "Source is not on the trusted list"
    if source_text == "__FETCH__":
        source_text, source_status = fetch_source(source)
    if not source_text:
        if source_status in (404, 410):
            return "hold", f"Bug: broken source link (HTTP {source_status})"
        return "hold", "Source page could not be opened to verify"

    # Story must match the source (title keywords present there)...
    tw = set(words(title))
    sw = set(words(source_text))
    if len(source_text) < 200 or any(b in source_text.lower() for b in BOTWALL):
        return "hold", "Source page could not be read fully to verify"
    if tw and len(tw & sw) / len(tw) < 0.5:
        return "hold", "Story does not clearly match the source"
    if any(e in low for e in EXTRAORDINARY) and tw and len(tw & sw) / len(tw) < 0.75:
        return "hold", "Extraordinary claim needs stronger source match"
    bw = set(words(story))
    if bw and len(bw & sw) / len(bw) < 0.30:
        return "hold", "Story body does not clearly match the source"
    if tw and len(tw & bw) / len(tw) < 0.35:
        return "hold", "Headline does not match the story body"
    src_nums = numbers_in(source_text)
    if numbers_in(title) - src_nums:
        return "hold", "Headline numbers do not match the source"
    story_nums = numbers_in(story)
    if len(story_nums) >= 2 and len(story_nums & src_nums) / len(story_nums) < 0.5:
        return "hold", "Story numbers do not match the source"
    src_norm = " " + " ".join(words(source_text)) + " "
    for q in quoted_spans(story):
        if " " + " ".join(words(q)) + " " not in src_norm:
            return "hold", "Quoted words not found in the source"
    title_words = set(words(title))
    for claim, opposite in ANTONYMS:
        if claim in title_words and claim not in sw and opposite in sw:
            return "hold", "Headline may contradict the source"
    # ...but must be own words, not copied sentences.
    story_words, source_words = words(story), words(source_text)
    quoted_words = sum(len(words(q)) for q in quoted_spans(story))
    if quoted_words > 60 or (story_words and quoted_words / len(story_words) > 0.30):
        return "hold", "Too much quoted text - copyright check needed"
    if shingles(story_words, 20) & shingles(source_words, 20):
        return "reject", "Long copied passage from the source"
    story_sh = shingles(story_words)
    if story_sh:
        copied = len(story_sh & shingles(source_words)) / len(story_sh)
        if copied > 0.25:
            return "reject", "Copied text from the source"
    src_short = shingles(source_words, 5)
    covered = set()
    for i in range(max(0, len(story_words) - 4)):
        if " ".join(story_words[i:i + 5]) in src_short:
            covered.update(range(i, i + 5))
    if story_words and len(covered) / len(story_words) > 0.45:
        return "reject", "Copied phrases from the source"
    if len(words(title)) >= 6 and " ".join(words(title)) in " ".join(source_words):
        return "hold", "Headline copied exactly from the source"
    if sub.get("has_photo") and any(k in low for k in AGENCY_PHOTO):
        return "hold", "Agency photo - licence not proven"
    if sub.get("has_photo") and any(k in low for k in PHOTO_RISK):
        return "hold", "Photo source/licence not proven"
    if sub.get("has_photo") and not any(k in low for k in PHOTO_OK):
        return "hold", "Photo licence/credit not stated"
    return "approve", "Trusted source, matches source, own words, not a duplicate"

def main():
    if not TOKEN:
        print(f"{ROBOT_NAME}: no ALD_REVIEW_TOKEN secret set; nothing done")
        return 0
    for bug in check_site_bugs():
        print(f"{ROBOT_NAME}: BUG site page broken: {bug}")
    pending = rpc("ald_token_pending_detail", {"p_token": TOKEN}) or []
    if not pending:
        print(f"{ROBOT_NAME}: pending=0")
        return 0
    approved = []
    for offset in (0, 50, 100, 150):
        try:
            page = rpc("ald_approved_light_page", {"p_limit": 50, "p_offset": offset}) or []
        except Exception:
            page = rpc("ald_approved_light", {"p_limit": 50}) or []
            approved += page
            break
        approved += page
        if len(page) < 50:
            break
    counts = {"approve": 0, "reject": 0, "hold": 0}
    seen = list(approved)  # also duplicate-check within this pending batch
    for sub in pending[:MAX_PER_RUN]:
        try:
            if not isinstance(sub, dict) or not sub.get("id"):
                raise ValueError("missing id")
            verdict, reason = judge(sub, seen)
        except Exception:
            verdict, reason = "hold", "Bug: robot could not read this submission"
        counts[verdict] += 1
        print(f"{ROBOT_NAME}: {verdict} ({reason})")  # no title/name/email ever
        if isinstance(sub, dict):
            seen.append(sub)
        if LIVE and verdict in ("approve", "reject"):
            try:
                # ald_robot_decide records decided_by='ALD Robot' in Admin
                # (Review by ALD Robot), separate from Muse review.
                rpc("ald_robot_decide", {"p_token": TOKEN, "p_id": sub["id"],
                                         "p_approve": verdict == "approve",
                                         "p_note": None if verdict == "approve"
                                                   else f"Review by {ROBOT_NAME}: {reason}"})
            except Exception:
                print(f"{ROBOT_NAME}: BUG decide failed, item left pending")
    print(f"{ROBOT_NAME}: done approve={counts['approve']} reject={counts['reject']} "
          f"hold={counts['hold']} live={LIVE}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
