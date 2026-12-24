#!/usr/bin/env python3
"""America Life Daily auto-review robot (Version 41 preview).

Runs WITHOUT Muse: a scheduled GitHub Actions job calls this script.
Safety model - the robot only decides when it is sure:
  APPROVE  trusted source, source page reachable, story matches the source,
           written in own words (not copied), not a duplicate, no spam,
           no personal data, photo credited / free-license or no photo.
  REJECT   clear spam/ad, personal data, duplicate of published news,
           copied text, or no source link at all. Always with a reason.
  HOLD     anything uncertain stays PENDING for a human/Muse check.
           The robot never guesses an approval.

Limits (honest): rules cannot prove a story is true, cannot judge photo
ownership, and cannot read meaning like a person. That is why uncertain
items are held, never approved.

Secrets: review token only from env ALD_REVIEW_TOKEN (GitHub Secret).
Never logged. Logs print counts + reason codes only - never titles,
names, emails or story text (the repo and its logs are public).
Default is DRY-RUN: set ALD_ROBOT_LIVE=1 to actually decide.
"""
import json, os, re, sys, urllib.request, urllib.parse
from difflib import SequenceMatcher

SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://rvbtvnmmztkggtbamxsh.supabase.co")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo")  # publishable, public by design
TOKEN = os.environ.get("ALD_REVIEW_TOKEN", "")
LIVE = os.environ.get("ALD_ROBOT_LIVE") == "1"
MAX_PER_RUN = 10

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
            "unsplash", "pexels", "pixabay", "photo:", "photo credit",
            "image:", "own photo", "my photo"]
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

def fetch_source_text(url):
    """Only trusted https hosts are fetched (no SSRF surface)."""
    if not url.startswith("https://") or not trusted_host(host_of(url)):
        return None
    req = urllib.request.Request(url, headers={"User-Agent": "AmericaLifeDaily-ReviewRobot/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            if r.status != 200:
                return None
            raw = r.read(600_000).decode("utf-8", "ignore")
    except Exception:
        return None
    raw = re.sub(r"(?is)<(script|style|noscript).*?</\1>", " ", raw)
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", raw))

def shingles(ws, n=8):
    return {" ".join(ws[i:i + n]) for i in range(max(0, len(ws) - n + 1))}

def judge(sub, approved, source_text="__FETCH__"):
    """Return (verdict, reason). verdict: approve / reject / hold."""
    title = (sub.get("title") or "").strip()
    story = (sub.get("story") or "").strip()
    source = (sub.get("source_url") or "").strip()
    low = (title + " " + story).lower()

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

    if not trusted_host(host_of(source)):
        return "hold", "Source is not on the trusted list"
    if source_text == "__FETCH__":
        source_text = fetch_source_text(source)
    if not source_text:
        return "hold", "Source page could not be opened to verify"

    # Story must match the source (title keywords present there)...
    tw = set(words(title))
    sw = set(words(source_text))
    if tw and len(tw & sw) / len(tw) < 0.5:
        return "hold", "Story does not clearly match the source"
    # ...but must be own words, not copied sentences.
    story_sh = shingles(words(story))
    if story_sh:
        copied = len(story_sh & shingles(words(source_text))) / len(story_sh)
        if copied > 0.25:
            return "reject", "Copied text from the source"
    if sub.get("has_photo") and not any(k in low for k in PHOTO_OK):
        return "hold", "Photo licence/credit not stated"
    return "approve", "Trusted source, matches source, own words, not a duplicate"

def main():
    if not TOKEN:
        print("robot: no ALD_REVIEW_TOKEN secret set; nothing done")
        return 0
    pending = rpc("ald_token_pending_detail", {"p_token": TOKEN}) or []
    if not pending:
        print("robot: pending=0")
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
    for sub in pending[:MAX_PER_RUN]:
        verdict, reason = judge(sub, approved)
        counts[verdict] += 1
        print(f"robot: {verdict} ({reason})")  # no title/name/email ever
        if LIVE and verdict in ("approve", "reject"):
            rpc("ald_token_decide", {"p_token": TOKEN, "p_id": sub["id"],
                                     "p_approve": verdict == "approve",
                                     "p_note": None if verdict == "approve" else reason})
            if verdict == "approve":
                approved.append(sub)  # later items duplicate-check against it
    print(f"robot: done approve={counts['approve']} reject={counts['reject']} "
          f"hold={counts['hold']} live={LIVE}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
