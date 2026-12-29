#!/usr/bin/env python3
"""ALD STAFF - America Life Daily review + news finder robot (Version 9.9.69 full automation).

Name: ALD STAFF. Every decision it makes is recorded in Admin as
decided_by = "ALD STAFF" (Review by ALD STAFF), never as Muse review.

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

Duplicate training (41.2): canonical source URLs (tracking/AMP/mobile
variants stripped), exact/near headline, headline word-set, story phrase
overlap, and same core event (shared named entities + numbers + headline
words) are compared with published and same-batch pending news. Strong
matches reject; medium same-event matches hold, because a genuine update
must not be guessed away. A reused photo fingerprint also holds/rejects.

Spam training (41.2): a spam score over promotional phrases, contact/
messaging calls to action, many/repeated/shortened/affiliate links, link
density, hashtag/emoji/caps/exclamation stuffing. Clear spam rejects,
borderline promotion holds.

Photo training (41.2): photo fingerprint (hash only, never the photo in
logs), file type/magic/size and EXIF/GPS checks when photo data is present,
AI/file/representational/screenshot/watermark/hotlinked photos held,
contradictory credits held, licence/own-photo/with-permission still
required. The robot still cannot see what a photo shows or prove ownership.

Site speed watch (41.2): every run times the home, community, submit,
sitemap, feed and translate-script pages and logs any slow (>3s),
oversized or broken page, with no Muse/credit. Watching reports
slowness early - it cannot by itself make a slow host fast, and it never
edits site code or the isolated translate files.

Security/storage/sitemap watch (41.2): every job checks public pages for
exposed secret patterns, mixed http resources and missing admin noindex;
checks sitemap/feed validity, URL count, homepage presence, no admin or
preview URLs, and that EVERY approved post is in the sitemap
(9.9.68, Tanvir: robot needs NO permission - all posts go into the
sitemap automatically; sitemap auto-updates every 15 minutes by its own
workflow, robot follows the sitemap index into sitemap-en.xml and
verifies every approved post is listed, reporting any missing count); and checks
Supabase storage percent (token-gated, counts only) plus GitHub repo
size, warning at 75/90/95%. Storage-save duty (9.9.17, Tanvir: storage
save so it does not grow fast, both sites): daily storage check, photos
compressed light (~60KB) with credit, reuse the SAME photo file when the
same image is used again (no duplicate photo/file storage), light cache,
generated share/sitemap files kept light, Supabase light stubs only,
monthly GitHub archive as existing. High storage = REPORT to owner in
Admin; NEVER delete old news/history to save space, no 95% delete-oldest
rule. Submissions carrying passwords,
one-time codes, API keys, seed phrases or executable download links are
rejected/held.

Site-light + auto-repair duty (9.9.11/9.9.12, Tanvir): ALD STAFF checks
site weight every job (homepage/latest data light, Staff news never
photo-less/credit-less/source-less, duplicates flagged, phone cache
trimmed) and safely auto-fixes what is inside Staff scope: Waiting
review retry every hour, Hold link-problem recheck (rotating normal
mobile browser names, clean link, AMP, trusted corroboration),
duplicate check before publish, finder finds a credited light photo
before publish or skips, broken button/link/page + sitemap/feed/share
sync detection with one safe re-check, safe-share skip/cooldown.
It NEVER deletes old news/history, guess-approves sensitive/doubtful
news, publishes photo-less/credit-less Staff news, spams share,
reveals secrets, or changes live code/Admin settings/passwords/
tokens/Translate/top bar/Stories. A code-level breakage it cannot
safely fix is reported as a real problem for Mohammad/Tanvir, never
silently ignored and never claimed fixed.

Safe share to other websites (9.9.68, Tanvir: robot needs NO
permission): hourly safe share on other legitimate websites/places
(Ping-O-Matic, Wayback rotate, 24h cooldown per place, max 1/hour,
skip+log when no safe place, never spam/fake visitors/personal data).
Safe share ping (41.2): at most TWICE a day (separate GitHub schedule,
never more than once an hour) the robot sends ONE ping with only the
public site name, homepage URL and RSS feed - no personal data, no email,
no account, no group spam. It rotates Ping-O-Matic and Wayback Save,
never retries in the same run, and logs only success/failure. Sharing
cannot guarantee visitors or income.

Mohammad check (9.9.75, Tanvir 2026-12-29): Mohammad checks once
daily at midnight Asia/Riyadh and gives all updates then; no
6-hour/daytime Mohammad check. This does NOT stop the robot:
robot hourly work continues (review, finder, safe share).

Hourly (9.9.72, Tanvir): the every-minute loop is OFF to save
Supabase bandwidth. GitHub cron starts the robot once an hour; one
pass reviews Waiting, finder-checks for new news, reviews again,
then stops. A code gate also skips any extra scheduled start
outside the top of the hour, so even an old frequent schedule
cannot burn bandwidth. Held items are rechecked once per hourly
job, never hammered; new pending items wait for the next hour.

Self-learning (41.2): each run re-learns from past HUMAN/Muse decisions
only (status + reject reason in the database) - never from ALD STAFF's own
decisions, so a robot mistake cannot teach itself. Bounded and safe:
a source host needs >=5 human approvals and 0 rejects to become learned-
trusted (still fetched and matched like any trusted source), >=3 rejects
and 0 approvals makes it risky (hold); a spam phrase needs >=3 human spam
rejections and 0 approvals; photo-credit wording needs repeated human
decisions; the duplicate headline threshold can only move inside
0.60-0.82 from >=3 human duplicate rejections. One example teaches
nothing, learning never approves by itself, and uncertain stays held.

News finder merged in (41.3, all-day since Version 45): the SAME ALD STAFF
also finds news, so there are not two robots. It searches ALL DAY with NO
time limit: every scheduled run (every 5 minutes, day and night) it reads
trusted public RSS feeds (BBC, DW, Al Jazeera, UN News, NPR, The Guardian),
and whenever it finds a story whose SAME core event appears in at least TWO
different trusted feeds (corroboration) it uploads it at once. It never
copies: no source sentence, headline or photo is reused - it writes a short
original fact brief from extracted facts only (names, numbers, topic words),
with attribution, a copied-phrase check against the source text, no photo,
and the source link kept separate. Upload goes to the Waiting review queue
(max 1 per minute check so one burst cannot flood the site; the next
minute continues, there is no daily cap and no time-of-day limit), and the review
side judges it in the same run like any submission: clear stories are
approved and published, unsure/sensitive stories go to the Hold folder for
the owner, duplicates are rejected. A robot-found item without the
two-source check line is held, never self-approved. Duplicate checks run
against published + pending + held + rejected news before submitting, so a
story already brought once is never uploaded again.

Mohammad-style judgement (41.5): the robot is taught the owner's editorial
habits as rules, not as a person. USA/everyday-life relevance comes first in
finder priority, then world stories with a clear everyday link (prices,
energy, food, travel, immigration, safety, disasters); categories are rotated
rather than one topic dominating. Neutral factual tone only: loaded/partisan
words, absolute certainty, predictions stated as fact, direct medical or
money advice, and sensational headlines hold for a human. Sensitive claims
(deaths/injuries, arrests/charges, election results/fraud, health cures,
war/attacks, self-harm, named minors or victims, communal blame) always hold
for a human check, even from a trusted source. Claims need attribution,
relative dates (today/yesterday) need a real date, the category must fit the
story, sentences must stay readable, and a story with no everyday-life
context holds instead of filling space. Finder briefs carry the preparation
date, attribution, what is not confirmed yet, the everyday-life angle, and an
update/correction line. This still cannot read meaning like Mohammad: when
the rules cannot tell, it holds and says why.

Wrong-news guard (9.9.33 LOCKED, Tanvir): ভুল খবর upload হবে না.
Approve only with trusted source + corroboration when link/source is
doubtful, headline/story numbers, quotes and dates matching source,
original own words, duplicate/copy check passed. Sensitive news always
Hold, never guess-approve, photo rescue never bypasses sensitive Hold.

Auto-merge rule (41.5): one ALD STAFF, all rules merged in one place.
Same core event is not automatically thrown away: exact duplicate (same
source, same headline/story, no new fact) rejects; same event WITH a genuine
new fact (new number, update/latest/confirmed marker, new named place/person
in the headline) is held as an AUTO-MERGE candidate so a human can merge the
new fact into the existing story instead of publishing a second copy. The
robot never merges into a published story by itself and never approves a
merge candidate alone. Finder corroboration is the same rule: two trusted
sources about one event are merged into ONE brief, conflicting figures are
flagged as not confirmed, never averaged or guessed.

Shared learning with Stories Robot (Version 64, Tanvir): teaching either
robot teaches both - new rules/checks auto-merge into News Robot and
Stories Robot alike (duplicate/copy guard, photo credit, monetization,
SEO/sitemap watch, security watch, secret guard, Hold/Reject-with-reason).
ONLY knowledge is shared. Data, admin, Supabase, GitHub, passwords, tokens,
visitor counts and submissions NEVER cross between the two sites. This
News Robot writes ONLY news on the news site, never stories; the Stories
Robot writes only stories. Shared learning alone never approves anything,
and self-learning still comes from human decisions only.

True news, link problem (Version 76, Tanvir: "খবর সত্যি হলে লিংক এর
সমস্যা নেই"): a blocked/unreadable source page or a source not on the
trusted list no longer holds a story by itself IF the same core event
is confirmed by other trusted sources (two different trusted hosts, or
one wire/official host, matching headline words/entities/numbers via
trusted feeds / Google News RSS filtered to trusted hosts only). Then
it approves when every other check passes (own words vs the confirming
text, photo-safe, neutral/attributed). Sensitive news still Holds for a
human, fake lookalike/hoax/spam/duplicate still reject/hold as before,
and if no trusted source confirms it, it still Holds - the robot never
guesses that unconfirmed news is true. Held link-problem news is
rechecked and approved once trusted confirmation appears.

Limits (honest): rules cannot prove a story is true, cannot judge photo
ownership, and cannot read meaning like a person. That is why uncertain
items are held, never approved.

Secrets: review token only from env ALD_REVIEW_TOKEN (GitHub Secret).
Never logged. Logs print counts + reason codes only - never titles,
names, emails or story text (the repo and its logs are public).
Default is DRY-RUN: set ALD_ROBOT_LIVE=1 to actually decide.
"""
import base64, gzip, hashlib, html as _html, json, os, pathlib, re, sys, time
import xml.etree.ElementTree as ET
import urllib.request, urllib.parse, urllib.error
from concurrent.futures import ThreadPoolExecutor
from collections import Counter
from datetime import date, datetime, timezone
from difflib import SequenceMatcher

SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://rvbtvnmmztkggtbamxsh.supabase.co")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo")  # publishable, public by design
TOKEN = os.environ.get("ALD_REVIEW_TOKEN", "")
LIVE = os.environ.get("ALD_ROBOT_LIVE") == "1"
MAX_PER_RUN = 30  # 9.9.5: clear a 30-item backlog in one batch
ROBOT_NAME = "ALD STAFF"  # Version 77: ALL robot work (post/review/hold) is ALD STAFF
FINDER_NAME = "ALD STAFF"  # byline name on news the finder uploads (45.1)

# Helper robots merged into ONE ALD STAFF (Version 56, Tanvir): these are
# duties inside the same robot, not separate robots/accounts. They share
# one Stop/Start power check and one secret guard.
HELPER_ROBOTS = (
    "Finder Helper",
    "Review Helper",
    "Duplicate & Copy Guard",
    "SEO & Sitemap Helper",
    "Visitor Helper",
    "Security & Watch Helper",
    "Monetization Guard",
)
def helper_robot_names():
    """Names of helpers merged inside ALD STAFF (Version 56)."""
    return HELPER_ROBOTS

# Shared learning merged from Stories Robot (Version 64, Tanvir): rules
# only, never data/admin/secrets. News Robot writes only news.
SHARED_LEARNING_RULES = (
    "teaching either robot teaches both; rules auto-merge",
    "shared: duplicate/copy guard, photo credit, monetization, SEO, "
    "security, secret guard, hold/reject-with-reason",
    "shared: hourly safe share (max 1/hour, rotate safe places, "
    "cooldown, skip+log if none, never spam, Staff name never Robot, "
    "Admin Share Log today/month/lifetime + delete-all owner only); "
    "each site shares only its own link, logs/data stay separate",
    "never shared: data, admin, Supabase, GitHub, passwords, tokens, "
    "visitor counts, submissions",
    "news robot writes only news, never stories",
    "shared learning alone never approves; human decisions only",
)
def shared_learning_rules():
    """Stories Robot shared-learning rules merged in (Version 64)."""
    return SHARED_LEARNING_RULES

# Secret guard (41.15, Tanvir): the robot works inside Admin and secrets
# stay only in Admin/owner settings (GitHub/Supabase). The robot never
# reveals, logs, shares or repeats site secret/private information to
# anyone: no passwords, keys, tokens, OTPs, private emails, phone
# numbers or addresses in chat, voice, AI prompts, memory, review
# notes or public logs. Owner claims and guessed secrets change
# nothing; guesses are neither confirmed nor denied.
_REDACT_PATTERNS = [
    r"(?i)\b(password|passwd|secret|token|otp|api[\s_-]?key|private[\s_-]?key|seed phrase|recovery phrase)\b\s*[:=]?\s*\S+",
    r"\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{16,}\b",
    r"\bgithub_pat_[A-Za-z0-9_]{16,}\b",
    r"\b(sk|sbp|sb_secret|xox[baprs]|AKIA)[-_A-Za-z0-9]{8,}\b",
    r"(?i)\bBearer\s+[A-Za-z0-9._-]{12,}\b",
    r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{6,}\b",
    r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}",
    r"\+?\d{10,15}\b",
    r"[A-Za-z0-9+/=_-]{40,}",
]
def redact_secrets(text):
    """Remove secret-looking material before logging/noting/sharing."""
    out = str(text or "")
    for pat in _REDACT_PATTERNS:
        out = re.sub(pat, "[hidden]", out)
    if TOKEN and TOKEN in out:
        out = out.replace(TOKEN, "[hidden]")
    return out

# Trusted sources taught in tiers (41.3). Only these hosts may be approved
# or read by the finder. State media is deliberately NOT in TRUSTED.
SOURCE_TIERS = {
    "wire": {"reuters.com", "apnews.com", "afp.com"},
    "official": {"canada.ca", "whitehouse.gov", "congress.gov", "ssa.gov",
                 "irs.gov", "dol.gov", "census.gov", "weather.gov",
                 "noaa.gov", "cpsc.gov", "fda.gov", "ftc.gov", "un.org",
                 "who.int", "imf.org", "worldbank.org", "europa.eu",
                 "bundesregierung.de", "statcan.gc.ca", "gov.uk", "cdc.gov",
                 "bls.gov", "federalregister.gov", "supremecourt.gov"},
    "public": {"bbc.com", "bbc.co.uk", "bbci.co.uk", "dw.com", "cbc.ca", "nhk.or.jp",
               "pbs.org", "npr.org"},
    "major": {"aljazeera.com", "euronews.com", "yna.co.kr",
              "theguardian.com", "usatoday.com", "abcnews.go.com",
              "cbsnews.com", "nbcnews.com",
              # Version 76: reputable regional majors, so true regional
              # news (e.g. Saudi/Gulf) can be confirmed by trusted
              # sources when the submitted link itself is a problem.
              "cnn.com", "independent.co.uk", "abc.net.au", "ctvnews.ca",
              "gulfnews.com", "khaleejtimes.com", "arabnews.com",
              "saudigazette.com.sa", "thenationalnews.com",
              "arabianbusiness.com", "gulfbusiness.com", "kuwaittimes.com",
              "arabtimesonline.com", "al-monitor.com",
              "timesofindia.indiatimes.com", "economictimes.com",
              "ndtv.com", "thehindu.com", "dawn.com", "tribune.com.pk",
              "scmp.com", "straitstimes.com", "hurriyetdailynews.com",
              "kyivpost.com"},
}
TRUSTED = set().union(*SOURCE_TIERS.values())
# State-controlled outlets: claims need non-state corroboration, never
# trusted alone, never finder feeds, never learned-trusted.
STATE_MEDIA = {"xinhuanet.com", "news.cn", "cgtn.com", "tass.com",
               "rt.com", "sputniknews.com", "presstv.ir", "spa.gov.sa",
               "globaltimes.cn", "chinadaily.com.cn"}
# Site stores category slugs (money-benefits); contributors/finder may
# send labels (Money & Benefits) or plain words (economy). Map every
# known form to the site slug so a good story is never held only for
# "Unknown category" (Version 44).
CATEGORY_ALIASES = {
    "money-benefits": "money-benefits", "money & benefits": "money-benefits",
    "money and benefits": "money-benefits", "money": "money-benefits",
    "benefits": "money-benefits", "economy": "money-benefits",
    "economic": "money-benefits", "business": "money-benefits",
    "finance": "money-benefits", "financial": "money-benefits",
    "jobs-immigration": "jobs-immigration",
    "jobs & immigration": "jobs-immigration",
    "jobs and immigration": "jobs-immigration", "jobs": "jobs-immigration",
    "job": "jobs-immigration", "immigration": "jobs-immigration",
    "weather-health": "weather-health", "weather & health": "weather-health",
    "weather and health": "weather-health", "weather": "weather-health",
    "health": "weather-health",
    "consumer-alerts": "consumer-alerts", "consumer alerts": "consumer-alerts",
    "consumer": "consumer-alerts", "consumer alert": "consumer-alerts",
    "top-headlines": "top-headlines", "top headlines": "top-headlines",
    "headlines": "top-headlines", "top stories": "top-headlines",
    "world": "world", "international": "world", "global": "world",
    "others": "others", "other": "others", "general": "others",
    "news": "others", "community": "others",
}
CATEGORIES = set(CATEGORY_ALIASES)

def normalize_category(value):
    """Site slug for a category in any known form, else ''."""
    key = re.sub(r"[\s_]+", " ", str(value or "").strip().lower())
    key = key.replace(" - ", "-").strip(" .")
    return CATEGORY_ALIASES.get(key, "") or \
        CATEGORY_ALIASES.get(key.replace(" ", "-"), "")
SPAM = ["casino", "betting", "viagra", "crypto giveaway", "earn money fast",
        "work from home and earn", "click here to buy", "limited offer buy",
        "free iphone", "lottery winner", "send bitcoin", "investment guaranteed",
        "double your money", "passive income guaranteed", "no investment needed",
        "claim your prize", "you have won", "free gift card", "make money online",
        "best deals buy now", "order now and save", "discount code",
        "promo code", "affiliate link", "sponsored post", "advertorial",
        "forex signals", "binary options", "loan approved instantly",
        "weight loss miracle", "buy followers", "seo service", "backlinks"]
PROMO_CTA = ["buy now", "order now", "click here", "sign up now", "join now",
             "subscribe now", "limited time", "act fast", "shop now",
             "visit our website", "check out our", "dm me", "message me on",
             "whatsapp me", "telegram me", "contact us to buy",
             "use my code", "use code", "shop the sale"]
PHOTO_MISLEADING = ["ai-generated", "ai generated", "generated by ai",
                    "file photo", "representational image",
                    "representative image", "illustration only",
                    "screenshot of", "screen grab", "watermarked",
                    "preview image", "comp image", "do not use"]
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
# Mohammad-style editorial judgement (41.5): neutral, attributed, careful.
SENSITIVE_PATTERNS = [
    (r"\b(killed|dead|death toll|died|injured|casualties|missing after)\b",
     "Sensitive claim (deaths/injuries) - needs human check"),
    (r"\b(arrested|charged with|accused of|found guilty|convicted of)\b",
     "Sensitive claim (arrest/charge) - needs human check"),
    (r"\b(election fraud|stolen election|won the election|votes counted|ballot fraud)\b",
     "Sensitive claim (election) - needs human check"),
    (r"\b(cures|cure for|vaccine causes|treatment works|dosage|stop taking)\b",
     "Sensitive claim (health) - needs human check"),
    (r"\b(missile strike|airstrike|air strike|invasion|terrorist attack|bombing|bombed)\b",
     "Sensitive claim (war/attack) - needs human check"),
    (r"\b(suicide|killed himself|killed herself|self-harm|self harm)\b",
     "Sensitive claim (self-harm) - needs human check"),
    (r"\b(muslims|hindus|christians|jews|sikhs) (did|caused|attacked|are responsible)\b",
     "Sensitive claim (communal blame) - needs human check"),
]
LOADED_WORDS = ["corrupt regime", "stupid", "idiotic", "evil", "traitor",
                "shameful", "disgraceful", "rigged", "propaganda",
                "fake president", "inhuman", "barbaric", "cowardly"]
CERTAINTY_WORDS = ["definitely will", "guaranteed to", "proven fact",
                   "no doubt", "everyone knows", "always causes",
                   "never fails", "will certainly", "100% certain"]
DIRECT_ADVICE = ["you should invest", "invest now", "buy this stock",
                 "you should take", "stop taking your", "readers should take",
                 "you must buy", "sell your shares"]
SENSATIONAL = ["bombshell", "explosive claim", "jaw-dropping", "insane",
               "unbelievable", "mind-blowing", "terrifying truth"]
ATTRIBUTION = ["said", "according to", "reported", "officials", "police",
               "court", "data show", "data shows", "study", "announced",
               "confirmed", "statement", "spokesperson", "authorities"]
EVERYDAY_CONTEXT = set(
    "families family residents workers prices price bills wages household "
    "budgets safety travel school schools homes home jobs health cost costs "
    "rent fuel food energy immigration visa warning guidance official "
    "consumers recall benefit benefits pension tax weather storm flood".split())
US_EVERYDAY = set(
    "united states america american washington congress senate social security "
    "irs medicare medicaid benefits immigration visa jobs wages prices rent "
    "fuel weather storm recall consumer health".split())
STOP = set("the a an and or of to in on for with as at by from is are was were "
           "be been it its this that after before over under new says said".split())

def words(t):
    return [w for w in re.findall(r"[a-z0-9]+", (t or "").lower()) if w not in STOP and len(w) > 2]

def norm_url(u):
    """Canonical URL for duplicate checks: tracking query/fragment and
    AMP/mobile variants of the same article count as the same source."""
    try:
        p = urllib.parse.urlparse(u or "")
        host = p.netloc.lower().removeprefix("www.")
        for pre in ("m.", "amp.", "mobile."):
            if host.startswith(pre):
                host = host[len(pre):]
        path = re.sub(r"/(amp|amphtml)(/|$)", "/", p.path.lower())
        path = re.sub(r"\.amp$", "", path.rstrip("/"))
        return host + path
    except Exception:
        return ""

def host_of(u):
    try:
        return urllib.parse.urlparse(u or "").netloc.lower().removeprefix("www.")
    except Exception:
        return ""

def trusted_host(h, extra=()):
    if is_state_media(h):
        return False
    return any(h == d or h.endswith("." + d) for d in TRUSTED) or h in set(extra or ())

def is_state_media(h):
    h = (h or "").lower()
    return any(h == d or h.endswith("." + d) for d in STATE_MEDIA)

def source_tier(h, learned=()):
    """wire/official/public/major/state/learned/unknown for a host."""
    h = (h or "").lower()
    if is_state_media(h):
        return "state"
    for tier, hosts in SOURCE_TIERS.items():
        if any(h == d or h.endswith("." + d) for d in hosts):
            return tier
    if h in set(learned or ()):
        return "learned"
    return "unknown"

def entities(t):
    """Capitalised names (people/places/orgs) for same-core-event checks."""
    out = set()
    for m in re.findall(r"\b[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})*\b", t or ""):
        for w in m.lower().split():
            if w not in STOP and w not in {"photo", "source", "monday",
                    "tuesday", "wednesday", "thursday", "friday",
                    "saturday", "sunday", "january", "february", "march",
                    "april", "may", "june", "july", "august", "september",
                    "october", "november", "december"}:
                out.add(w)
    return out

def photo_fingerprint(sub):
    """Hash-only photo identity (never log/show the photo itself)."""
    if not isinstance(sub, dict):
        return ""
    h = sub.get("photo_hash")
    if isinstance(h, str) and re.fullmatch(r"[0-9a-fA-F]{16,64}", h.strip()):
        return h.strip().lower()
    data = sub.get("photo_data")
    if isinstance(data, str) and data.startswith("data:image/"):
        return hashlib.sha256(data.encode()).hexdigest()
    return ""

def spam_score(title, story):
    """Return (score, signals). Clear spam scores high; borderline holds."""
    low = (title + " " + story).lower()
    score, signals = 0, []
    hits = [s for s in SPAM if s in low]
    strong = {"casino", "viagra", "crypto giveaway", "free iphone",
              "lottery winner", "send bitcoin", "double your money",
              "claim your prize", "buy followers", "binary options"}
    if hits:
        score += sum(6 if h in strong else 3 for h in hits)
        signals.append("spam phrase")
    cta = [s for s in PROMO_CTA if s in low]
    if cta:
        score += 2 * len(cta); signals.append("sales call to action")
    urls = re.findall(r"https?://[^\s)]+", story or "")
    hosts = [host_of(u) for u in urls]
    if len(urls) >= 2:
        score += len(urls); signals.append("many links")
    if hosts and max(hosts.count(h) for h in set(hosts)) >= 2:
        score += 2; signals.append("repeated link")
    if any(h in SHORTENERS for h in hosts):
        score += 3; signals.append("shortened link")
    if re.search(r"[?&](ref|aff|affiliate|tag|utm_[a-z]+)=", low):
        score += 2; signals.append("affiliate/tracking link")
    if len(re.findall(r"#\w+", story or "")) >= 5:
        score += 4; signals.append("hashtag stuffing")
    if len(re.findall(r"[\U0001F300-\U0001FAFF]", story or "")) >= 8:
        score += 1; signals.append("emoji stuffing")
    if (story or "").count("!") >= 5:
        score += 1; signals.append("exclamation stuffing")
    letters = [c for c in (story or "") if c.isalpha()]
    if len(letters) > 200 and sum(c.isupper() for c in letters) / len(letters) > 0.35:
        score += 2; signals.append("shouting text")
    return score, signals

def photo_problems(sub, title, story, learning=None):
    """Return hold reason for photo risks, or None. Licence still required."""
    low = (title + " " + story).lower()
    has_photo = bool(sub.get("has_photo") or sub.get("photo_data")
                     or sub.get("photo_hash"))
    if sub.get("photo_data") and not sub.get("has_photo", True):
        return "Photo data present but photo flag missing - bug check needed"
    data = sub.get("photo_data")
    if isinstance(data, str) and data:
        m = re.fullmatch(r"data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)", data)
        if not m:
            return "Photo file format not recognised"
        try:
            raw = base64.b64decode(m.group(2), validate=True)
        except Exception:
            return "Photo file is broken"
        magic = {"jpeg": raw[:3] == b"\xff\xd8\xff",
                 "png": raw[:8] == b"\x89PNG\r\n\x1a\n",
                 "webp": raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"}
        if not magic[m.group(1)]:
            return "Photo file type does not match its contents"
        if len(raw) < 2048:
            return "Photo is too small/blank to verify"
        if len(data) > 160000:
            return "Photo is too heavy for the fast site"
        if b"Exif" in raw[:65536] or b"GPS" in raw[:65536]:
            return "Photo may carry private location data (EXIF/GPS)"
    if not has_photo:
        if re.search(r"\b(photo|image|picture)\s+(attached|above|below)\b", low):
            return "Story mentions a photo but none is attached"
        # Version 9.9.9 (Tanvir): ALD STAFF finder news must NEVER
        # publish without a credited photo. Contributors may still
        # submit without one; Staff news holds until a photo is added.
        if str(sub.get("name") or "").strip() == FINDER_NAME:
            return "ALD STAFF news has no photo - credited photo required"
        return None
    # Version 9.9.24 (Tanvir/Mohammad Hold check): a credited
    # Wikimedia/CC "file photo" or "representative photo" is NOT a
    # false Hold - credit was present in 3 of 17 held stories but
    # "file photo" was checked before the credit. Hard risks
    # (AI/screenshot/watermark/do-not-use) still hold; soft
    # file/representative/illustration labels hold only when no
    # licence/credit is stated.
    _hard_photo = ("ai-generated", "ai generated", "generated by ai",
                   "screenshot of", "screen grab", "watermarked",
                   "preview image", "comp image", "do not use")
    if any(k in low for k in _hard_photo):
        return "Photo may be AI/file/screenshot/watermarked - human check needed"
    # 9.9.32 LOCKED simple photo rule (Tanvir): any credit/source
    # note from the contributor is accepted. No credit is never a
    # reject by itself - run_once/recheck replace the photo with a
    # credited Wikimedia representative photo and approve clear news.
    _credited = any(k in low for k in PHOTO_OK) or bool(re.search(
        r"\b(photo|image|picture|credit|source)\s*[:\-]\s*\S+", low))
    if not _credited and any(k in low for k in PHOTO_MISLEADING):
        return "Photo licence/credit not stated for file/representative photo"
    if re.search(r"https?://\S+\.(?:jpe?g|png|webp)\b", low):
        return "Hotlinked photo URL - licence not proven"
    own = any(k in low for k in ("own photo", "my photo", "photo by me"))
    agency = any(k in low for k in AGENCY_PHOTO)
    if own and agency:
        return "Photo credit contradicts itself (own photo vs agency)"
    learn = learning or {}
    if any(k in low for k in learn.get("photo_risk_terms", ())):
        return "Photo credit pattern rejected by human reviewers before"
    if agency:
        return "Agency photo - licence not proven"
    if any(k in low for k in PHOTO_RISK):
        return "Photo source/licence not proven"
    if _credited or any(k in low for k in PHOTO_OK) or \
            any(k in low for k in learn.get("photo_ok_terms", ())):
        return None
    return "Photo licence/credit not stated"

def rpc(name, payload):
    # Version 9.9.2: large RPC replies (pending/approved with photos)
    # were dying with IncompleteRead, so the robot saw no pending
    # news and never reviewed/published. Ask for identity encoding,
    # decompress gzip if sent anyway, and retry once on a dropped
    # connection. 9.9.19: gzip - identity encoding truncated
    # large pending/approved replies (IncompleteRead), robot saw
    # no Waiting news and queue stuck; gzip reply decompresses below.
    last = None
    for _attempt in range(4):  # 9.9.18: dropped large replies retry more
        req = urllib.request.Request(
            f"{SUPABASE_URL}/rest/v1/rpc/{name}",
            data=json.dumps(payload).encode(),
            headers={"apikey": SUPABASE_KEY,
                     "Authorization": f"Bearer {SUPABASE_KEY}",
                     "Content-Type": "application/json",
                     "Accept-Encoding": "gzip"})  # 9.9.19: identity truncated large RPC replies
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                raw = r.read()
            if raw[:2] == b"\x1f\x8b":
                raw = gzip.decompress(raw)
            return json.loads(raw or b"null")
        except Exception as exc:
            last = exc
            if type(exc).__name__ not in ("IncompleteRead",
                                          "RemoteDisconnected",
                                          "ConnectionResetError",
                                          "TimeoutError", "URLError"):
                raise
            time.sleep(min(8, 2 ** _attempt))  # brief backoff, then retry
    raise last

def _source_variants(url):
    """Alternate trusted URLs to try when a source blocks the robot (66)."""
    out=[url]
    u=urllib.parse.urlparse(url)
    clean=urllib.parse.urlunparse(u._replace(query="",fragment=""))
    if clean not in out: out.append(clean)
    if not u.path.rstrip("/").endswith("/amp"):
        amp=urllib.parse.urlunparse(u._replace(path=u.path.rstrip("/")+"/amp",query="",fragment=""))
        if amp not in out: out.append(amp)
    return out

# Version 73: several normal browser names, rotated on every source/feed
# request so no single robot name is sent to source sites.
BROWSER_USER_AGENTS=[
 "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Mobile Safari/537.36",
 "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
 "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1",
 "Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36",
 "Mozilla/5.0 (Android 14; Mobile; rv:122.0) Gecko/122.0 Firefox/122.0",
 "Mozilla/5.0 (Linux; Android 13; Redmi Note 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 EdgA/120.0.0.0",
]
_browser_ua_index=[0]
def next_browser_user_agent():
    ua=BROWSER_USER_AGENTS[_browser_ua_index[0]%len(BROWSER_USER_AGENTS)]
    _browser_ua_index[0]+=1
    return ua

def fetch_source(url, extra_trusted=()):
    """Return (text, http_status). Only trusted https hosts (no SSRF).
    Version 9.9.5 (Tanvir: 30 stuck, source site will not open): at most
    FOUR quick tries total (original / clean / AMP, one normal mobile
    browser name each, one retry with another name only on 401/403/429),
    8s timeout, full browser headers. The old 3 variants x 6 names x 20s
    could stall one review for minutes, so the queue never cleared.
    Page meta (og:title/description, JSON-LD headline) is read too, so a
    light/blocked page that still names the story can verify it. If every
    try fails the caller corroborates via trusted feeds instead of
    holding true news for the link alone; sensitive news still Holds."""
    if not url.startswith("https://") or not trusted_host(host_of(url), extra_trusted):
        return None, None
    variants=_source_variants(url)
    attempts=[(variants[0],next_browser_user_agent())]
    for v in variants[1:]:
        attempts.append((v,next_browser_user_agent()))
    attempts.append((variants[0],next_browser_user_agent()))
    last_status=None
    for i,(variant,ua) in enumerate(attempts):
        if i==len(attempts)-1 and last_status not in (401,403,429,None):
            break  # last retry only when a browser name might matter
        req=urllib.request.Request(variant,headers={
            "User-Agent":ua,
            "Accept":"text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language":"en-US,en;q=0.9",
            "Accept-Encoding":"gzip",
            "Upgrade-Insecure-Requests":"1",
            "Sec-Fetch-Dest":"document","Sec-Fetch-Mode":"navigate",
            "Sec-Fetch-Site":"none","Sec-Fetch-User":"?1"})
        try:
            with urllib.request.urlopen(req,timeout=8) as r:
                last_status=r.status
                if r.status!=200 or not r.geturl().startswith("https://") \
                        or not trusted_host(host_of(r.geturl()),extra_trusted):
                    continue
                ctype=(r.headers.get("Content-Type") or "").lower()
                if ctype and "text/html" not in ctype and "text/plain" not in ctype:
                    continue
                raw_bytes=r.read(600_000)
                if raw_bytes[:2]==b"\x1f\x8b":
                    try: raw_bytes=gzip.decompress(raw_bytes)
                    except Exception: pass
                raw=raw_bytes.decode("utf-8","ignore")
        except urllib.error.HTTPError as e:
            last_status=e.code
            if e.code in (404,410):
                return None,e.code
            continue
        except Exception:
            continue
        meta=" ".join(re.findall(
            r'<meta[^>]+(?:property|name)=["\'](?:og:title|og:description|twitter:title|twitter:description|description)["\'][^>]+content=["\']([^"\']+)["\']',
            raw, flags=re.I))
        meta+=" "+" ".join(re.findall(r'"headline"\s*:\s*"([^"]+)"', raw))
        body=re.sub(r"(?is)<(script|style|noscript).*?</\1>"," ",raw)
        text=re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," ",body))
        text=(meta+" "+text).strip()
        if len(text)>=200:
            return text,200
        last_status=200
    return None,last_status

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
                req = urllib.request.Request(url, headers={"User-Agent": "ALD STAFF (America Life Daily)"})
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

WATCH_PAGES = SITE_PAGES + [
    "https://americalifedaily.online/assets/ald-translate.js"]
SLOW_SECONDS = float(os.environ.get("ALD_SITE_SLOW_SECONDS", "3"))

def check_site_speed(fetch=None, slow_seconds=None):
    """Time key pages; return slow/broken/oversized warnings (log-only).
    Watching only - never edits site or translate files."""
    limit = SLOW_SECONDS if slow_seconds is None else slow_seconds
    warnings = []
    for url in WATCH_PAGES:
        started = time.monotonic()
        try:
            if fetch is not None:
                status, body = fetch(url)
            else:
                req = urllib.request.Request(
                    url, headers={"User-Agent": "ALD STAFF (America Life Daily)"})
                with urllib.request.urlopen(req, timeout=20) as r:
                    status = r.status
                    body = r.read(2_000_000).decode("utf-8", "ignore")
        except Exception:
            warnings.append(url + " unreachable")
            continue
        took = time.monotonic() - started
        if status != 200:
            warnings.append(f"{url} HTTP {status}")
        elif took > limit:
            warnings.append(f"{url} slow {took:.1f}s")
        elif url.endswith(".online/") and len(body) > 1_500_000:
            warnings.append(url + " homepage too heavy")
        elif url.endswith(".online/") and "America Life Daily" not in body:
            warnings.append(url + " missing site name (broken homepage)")
    return warnings


def check_sitemap(fetch=None, approved_ids=()):
    """Watch sitemap/feed auto-update health. Report only, never rewrite."""
    warnings = []
    def get(url):
        if fetch is not None:
            return fetch(url)
        req = urllib.request.Request(
            url, headers={"User-Agent": "ALD STAFF (America Life Daily)"})
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, r.read(2_000_000).decode("utf-8", "ignore")
    try:
        status, body = get("https://americalifedaily.online/sitemap.xml")
    except Exception:
        return ["sitemap.xml unreachable"]
    if status != 200:
        return [f"sitemap.xml HTTP {status}"]
    locs = re.findall(r"<loc>([^<]+)</loc>", body)
    # 9.9.68: root sitemap.xml is a sitemap INDEX - follow it into the
    # English sitemap so EVERY approved post can be verified listed.
    if "<sitemapindex" in body:
        child = next((u for u in locs if u.endswith("sitemap-en.xml")),
                     locs[0] if locs else "")
        if child:
            try:
                cstatus, cbody = get(child)
                if cstatus == 200:
                    locs = re.findall(r"<loc>([^<]+)</loc>", cbody)
                else:
                    warnings.append(f"sitemap-en.xml HTTP {cstatus}")
            except Exception:
                warnings.append("sitemap-en.xml unreachable")
    if ("<urlset" not in body and "<sitemapindex" not in body) or not locs:
        warnings.append("sitemap.xml invalid or empty")
    if "https://americalifedaily.online/" not in locs:
        warnings.append("sitemap.xml missing homepage")
    if any("/admin" in u or "/preview/" in u for u in locs):
        warnings.append("sitemap.xml contains admin/preview URL")
    if len(locs) < 50:
        warnings.append(f"sitemap.xml only {len(locs)} URLs (may be stale/broken)")
    # 9.9.68: ALL approved posts must be in sitemap, not only latest.
    _ids = [str(x) for x in (approved_ids or ()) if x]
    _missing = [x for x in _ids if not any(x in u for u in locs)]
    if _missing:
        warnings.append(
            f"{len(_missing)} approved post(s) not in sitemap yet "
            "(auto sitemap workflow should add them; robot keeps "
            "watching, no permission needed)")
    try:
        fstatus, fbody = get("https://americalifedaily.online/feed.xml")
        if fstatus != 200 or "<rss" not in fbody and "<feed" not in fbody:
            warnings.append("feed.xml invalid or down")
    except Exception:
        warnings.append("feed.xml unreachable")
    return warnings

SEO_LANGS = ["en","bn","ar","hi","ur","es","fr","de","ru","zh-CN","pt","ja","ko","tr","id"]

def check_seo_languages(fetch=None):
    """All-language Google SEO watch (Version 50): every language link,
    hreflang + x-default on homepage and in sitemap. Report only;
    never edit code, never keyword-stuff/cloak/spam. Ranking is Google's."""
    warnings = []
    def get(url):
        if fetch is not None:
            return fetch(url)
        req = urllib.request.Request(
            url, headers={"User-Agent": "ALD STAFF (America Life Daily)"})
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, r.read(2_000_000).decode("utf-8", "ignore")
    try:
        status, home = get("https://americalifedaily.online/")
    except Exception:
        return ["seo: homepage unreachable"]
    if status != 200:
        return [f"seo: homepage HTTP {status}"]
    for lang in SEO_LANGS + ["x-default"]:
        if f'hreflang="{lang}"' not in home:
            warnings.append(f"seo: homepage missing hreflang {lang}")
    try:
        sstatus, smap = get("https://americalifedaily.online/sitemap.xml")
        if sstatus != 200:
            warnings.append(f"seo: sitemap HTTP {sstatus}")
        else:
            for lang in SEO_LANGS + ["x-default"]:
                if f'hreflang="{lang}"' not in smap:
                    warnings.append(f"seo: sitemap missing hreflang {lang}")
    except Exception:
        warnings.append("seo: sitemap unreachable")
    for lang in SEO_LANGS:
        url = ("https://americalifedaily.online/" if lang == "en"
               else f"https://americalifedaily.online/{lang.lower()}/")
        try:
            lstatus, _ = get(url)
            if lstatus != 200:
                warnings.append(f"seo: language {lang} HTTP {lstatus}")
        except Exception:
            warnings.append(f"seo: language {lang} unreachable")
    return warnings


_SECRET_PATTERNS = [r"service[_-]?role", r"-----BEGIN [A-Z ]*PRIVATE KEY",
                    r"sb_secret_[A-Za-z0-9]", r"ghp_[A-Za-z0-9]{20,}",
                    r"AKIA[0-9A-Z]{16}"]
def check_security(fetch=None):
    """Watch public pages for exposed secrets / mixed content / noindex."""
    warnings = []
    pages = ["https://americalifedaily.online/",
             "https://americalifedaily.online/admin.html",
             "https://americalifedaily.online/submit.html"]
    for url in pages:
        try:
            if fetch is not None:
                out = fetch(url)
                status, body = out[0], out[1]
            else:
                req = urllib.request.Request(
                    url, headers={"User-Agent": "ALD STAFF (America Life Daily)"})
                with urllib.request.urlopen(req, timeout=20) as r:
                    status = r.status
                    body = r.read(600_000).decode("utf-8", "ignore")
        except Exception:
            warnings.append(url + " unreachable (security watch)")
            continue
        if status != 200:
            warnings.append(f"{url} HTTP {status} (security watch)")
            continue
        if any(re.search(pat, body) for pat in _SECRET_PATTERNS):
            warnings.append(url + " possible exposed secret pattern")
        if re.search(r'(?:src|href)="http://', body):
            warnings.append(url + " mixed http resource")
        if url.endswith("/admin.html") and "noindex" not in body.lower():
            warnings.append("admin.html missing noindex")
    return warnings

def storage_warnings(stats=None, github_size_kb=None):
    """Warn at 75/90/95% storage. Report owner; never delete old news/history."""
    warnings = []
    if isinstance(stats, dict) and stats.get("limit_bytes"):
        pct = 100.0 * float(stats.get("db_bytes") or 0) / float(stats["limit_bytes"])
        if pct >= 95:
            warnings.append(f"Supabase storage {pct:.1f}% - REPORT to owner, never delete old news/history to save space")
        elif pct >= 90:
            warnings.append(f"Supabase storage {pct:.1f}% - nearly full")
        elif pct >= 75:
            warnings.append(f"Supabase storage {pct:.1f}% - getting full")
    if github_size_kb:
        pct = 100.0 * float(github_size_kb) / (1024 * 1024)  # of ~1GB Pages guide
        if pct >= 75:
            warnings.append(f"GitHub repo size about {pct:.1f}% of 1GB guide")
    return warnings

def check_storage():
    stats, github_kb = None, None
    try:
        stats = rpc("ald_robot_storage", {"p_token": TOKEN})
    except Exception:
        pass  # SQL not run yet; stay silent, other watches continue
    try:
        req = urllib.request.Request(
            "https://api.github.com/repos/macomputerbdt-sketch/america-life-daily",
            headers={"User-Agent": "ALD STAFF (America Life Daily)",
                     "Accept": "application/vnd.github+json"})
        with urllib.request.urlopen(req, timeout=15) as r:
            github_kb = json.loads(r.read() or b"{}").get("size")
    except Exception:
        pass
    return storage_warnings(stats, github_kb)



def _photo_credit_of(post):
    """Visible credit text from latest.json credit field or story."""
    credit = str((post or {}).get("credit") or "").strip()
    if credit:
        return credit
    m = re.search(r"((?:Representative photo|Photo):[^\n]{3,160})",
                  str((post or {}).get("story") or ""))
    return m.group(1).strip() if m else ""

def check_site_light(fetch=None):
    """Daily site-light duty (9.9.11, fixed 9.9.12): weight, Staff
    photo/source/credit, duplicates, phone-cache limits. Credit is
    read from the latest.json credit field (story there is only a
    220-char excerpt, so the credit at the story end was invisible
    and every Staff story warned falsely). Warnings only."""
    warnings = []
    def get(url):
        if fetch is not None:
            return fetch(url)
        req = urllib.request.Request(
            url, headers={"User-Agent": "ALD STAFF (America Life Daily)"})
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, r.read(2_000_000).decode("utf-8", "ignore")
    try:
        status, home = get("https://americalifedaily.online/")
        if status != 200:
            warnings.append(f"site-light: homepage HTTP {status}")
        elif len(home) > 180_000:
            warnings.append(f"site-light: homepage heavy {len(home)//1024}KB")
    except Exception:
        warnings.append("site-light: homepage unreachable")
    try:
        status, body = get("https://americalifedaily.online/share/latest.json")
        if status != 200:
            warnings.append(f"site-light: latest.json HTTP {status}")
        else:
            if len(body) > 250_000:
                warnings.append(f"site-light: latest.json heavy {len(body)//1024}KB")
            posts = (json.loads(body) or {}).get("posts") or []
            ids = [str(x.get("id")) for x in posts if isinstance(x, dict) and x.get("id")]
            if len(ids) != len(set(ids)):
                warnings.append("site-light: duplicate story entries in latest.json")
            photos = [x.get("photo") for x in posts
                      if isinstance(x, dict) and x.get("photo")]
            if len(photos) != len(set(photos)):
                warnings.append("site-light: duplicate photo files in latest.json")
            # 9.9.29 prevention: duplicate Staff titles / MORE NEWS x3 /
            # sign-in overlay guard missing => real problem for Mohammad
            _staff_titles = [re.sub(r"\s+", " ", str(x.get("title") or "")
                             .lower()).strip() for x in posts
                             if isinstance(x, dict)
                             and x.get("name") == "ALD STAFF"]
            if len(_staff_titles) != len(set(_staff_titles)):
                warnings.append("site-light: duplicate ALD STAFF title in "
                                "latest.json - check Admin Staff listing")
            try:
                _st2, _home2 = get("https://americalifedaily.online/")
                if _st2 == 200:
                    if _home2.lower().count(">more news<") > 1 and \
                            "__aldFix29" not in _home2:
                        warnings.append("site-light: MORE NEWS heading "
                                        "repeated on homepage")
                    if 'id="ald-gonetap"' in _home2 and \
                            "position:fixed" in _home2.split(
                                'id="ald-gonetap"',1)[1][:300]:
                        warnings.append("site-light: sign-in card is "
                                        "fixed/overlay again - must stay "
                                        "in-flow, never cover hero/story")
                    _titles=[str(x.get("title") or "") for x in posts[:40]
                             if isinstance(x,dict)]
                    _stop={"the","a","an","of","in","on","to","for",
                           "after","over","says","say","said","by","at"}
                    def _core(t):
                        return {w for w in re.findall(r"[a-z0-9]+",t.lower())
                                if w not in _stop}
                    _dup=False
                    for _i in range(len(_titles)):
                        for _j in range(_i+1,len(_titles)):
                            _a,_b=_core(_titles[_i]),_core(_titles[_j])
                            if _a and _b and len(_a&_b)>=4 and \
                                    len(_a&_b)/min(len(_a),len(_b))>=0.62:
                                _dup=True
                    if _dup:
                        warnings.append("site-light: near-duplicate "
                                        "cards in latest news - home "
                                        "dedupe must keep newest only")
            except Exception:
                pass
            # Staff day is Asia/Riyadh (UTC+3), not UTC.
            today = datetime.fromtimestamp(
                time.time() + 3 * 3600, timezone.utc).date().isoformat()
            def _riyadh_day(x):
                raw = str(x.get("approved_at") or x.get("created_at") or "")
                try:
                    when = datetime.fromisoformat(raw.replace("Z", "+00:00"))
                    if when.tzinfo is None:
                        when = when.replace(tzinfo=timezone.utc)
                    return datetime.fromtimestamp(
                        when.timestamp() + 3 * 3600, timezone.utc).date().isoformat()
                except Exception:
                    return raw[:10]
            bad = [x for x in posts if isinstance(x, dict)
                   and x.get("name") == "ALD STAFF"
                   and _riyadh_day(x) == today
                   and (not x.get("photo") or not x.get("source_url")
                        or not _photo_credit_of(x))]
            if bad:
                warnings.append(
                    f"site-light: {len(bad)} ALD STAFF news today missing "
                    "photo, photo credit or source")
    except Exception:
        warnings.append("site-light: latest.json unreachable/invalid")
    # Storage-save (9.9.17): generated files + photo weight stay light.
    for _name, _url, _max in (
            ("sitemap.xml", "https://americalifedaily.online/sitemap.xml", 300_000),
            ("feed.xml", "https://americalifedaily.online/feed.xml", 200_000)):
        try:
            _st, _body = get(_url)
            if _st == 200 and len(_body) > _max:
                warnings.append(
                    f"storage-save: {_name} heavy {len(_body)//1024}KB - "
                    "keep generated files light, report owner, never delete old news")
        except Exception:
            pass
    try:
        _st, _body = get("https://americalifedaily.online/share/latest.json")
        if _st == 200:
            _posts = (json.loads(_body) or {}).get("posts") or []
            _heavy = 0
            for _x in _posts[:10]:
                _ph = str((_x or {}).get("photo") or "")
                if not _ph or _ph.startswith("http"):
                    continue
                try:
                    _pst, _pbody = get("https://americalifedaily.online/" + _ph.lstrip("/"))
                    if _pst == 200 and len(_pbody) > 90_000:
                        _heavy += 1
                except Exception:
                    pass
            if _heavy:
                warnings.append(
                    f"storage-save: {_heavy} latest photo(s) over ~90KB - "
                    "compress light (~60KB) with credit, reuse same photo file")
    except Exception:
        pass
    # 9.9.67 BOTH-SITES fully-light watch (Tanvir): newspaper + Stories
    # core weight early warning, warnings only, old news/stories NEVER
    # deleted to save space - lighten/compress/report owner instead.
    for _name, _url, _max in (
            ("newspaper style.css", "https://americalifedaily.online/assets/style.css", 130_000),
            ("Stories homepage", "https://americalifedaily.online/stories/", 90_000),
            ("Stories data.js", "https://americalifedaily.online/stories/data.js", 220_000),
            ("Stories sitemap", "https://americalifedaily.online/stories/sitemap.xml", 150_000)):
        try:
            _st, _body = get(_url)
            if _st != 200:
                warnings.append(f"site-light: {_name} HTTP {_st}")
            elif len(_body) > _max:
                warnings.append(
                    f"site-light: {_name} heavy {len(_body)//1024}KB - "
                    "keep both sites fully light, report owner, "
                    "never delete old news/stories/history")
        except Exception:
            warnings.append(f"site-light: {_name} unreachable")
    try:
        status, sw = get("https://americalifedaily.online/sw.js")
        if status == 200:
            m = re.search(r"MAX_NEWS\s*=\s*(\d+)", sw)
            if m and int(m.group(1)) > 20:
                warnings.append("site-light: phone news cache too large")
            trims = [int(x) for x in re.findall(r"trimCache\(\w+,\s*(\d+)\)", sw)]
            if trims and max(trims) > 60:
                warnings.append("site-light: phone cache trim limit too large")
    except Exception:
        pass
    return warnings

def auto_repair_watches(learned_approved=(), fetch=None):
    """Auto-repair duty (9.9.12): run every watch, safely re-check a
    failing watch once (transient failures recover by themselves),
    and report what recovered vs what is a real code-level problem
    for Mohammad/Tanvir. Never edits code/secrets/live site, never
    deletes news, never guess-approves. Returns (warnings, actions)."""
    latest_ids = [a.get("id") for a in (learned_approved or ())
                  if isinstance(a, dict) and a.get("id")]
    checks = [
        ("broken page/button/link", lambda: check_site_bugs(fetch=fetch)),
        ("site speed", lambda: check_site_speed(fetch=fetch)),
        ("security", lambda: check_security(fetch=fetch)),
        ("sitemap/feed/share sync",
         lambda: check_sitemap(fetch=fetch, approved_ids=latest_ids)),
        ("seo languages", lambda: check_seo_languages(fetch=fetch)),
        ("site-light/photo-credit", lambda: check_site_light(fetch=fetch)),
    ]
    warnings, actions = [], []
    for name, fn in checks:
        try:
            found, acts = safe_self_fix(fn)
        except Exception:
            found, acts = [name + " check failed"], []
        if acts and not found:
            actions.append(name + ": recovered on safe re-check")
        for w in found:
            warnings.append(w + " [auto-repair: reported for Mohammad, "
                            "code-level fix needed, not claimed fixed]")
    return warnings, actions

SHARE_TARGETS = ("pingomatic", "wayback")
def safe_share_ping(slot=0, opener=None, live=None):
    """One safe share ping. Public site name/URL/feed only, no retry."""
    if live is None:
        live = os.environ.get("ALD_ROBOT_SHARE_LIVE") == "1"
    target = SHARE_TARGETS[int(slot) % len(SHARE_TARGETS)]
    if target == "pingomatic":
        query = urllib.parse.urlencode({
            "title": "America Life Daily",
            "blogurl": "https://americalifedaily.online/",
            "rssurl": "https://americalifedaily.online/feed.xml",
            "chk_weblogscom": "on", "chk_blogs": "on",
            "chk_feedburner": "on"})
        url = "https://pingomatic.com/ping/?" + query
    else:
        url = "https://web.archive.org/save/https://americalifedaily.online/"
    if not live:
        print(f"{ROBOT_NAME}: SHARE dry-run target={target} (nothing sent)")
        return target, False
    try:
        req = urllib.request.Request(
            url, headers={"User-Agent": "ALD STAFF (America Life Daily)"})
        if opener is not None:
            status = opener(req)
        else:
            with urllib.request.urlopen(req, timeout=30) as r:
                status = r.status
                r.read(100_000)
        ok = 200 <= int(status) < 400
    except Exception:
        ok = False
    print(f"{ROBOT_NAME}: SHARE target={target} {'sent' if ok else 'failed'}")
    return target, ok

def _share_log(place, status, note):
    try:
        rpc("ald_share_add", {"p_place": place,
            "p_story_url": "https://americalifedaily.online/",
            "p_status": status, "p_note": note})
    except Exception:
        print(f"{ROBOT_NAME}: SHARE log pending (run share-log SQL)")

def hourly_safe_share(opener=None, live=None):
    """Version 9.9.7 (Tanvir, both sites same setup): check every
    hour, share at most once per hour, only a safe legitimate place
    whose cooldown (24h per place) has passed; rotate places; no
    safe place = skip + log, never spam. Public name ALD STAFF,
    site name/URL/feed only, no personal info, no fake visitors."""
    if live is None:
        live = os.environ.get("ALD_ROBOT_SHARE_LIVE") == "1"
    try:
        last = rpc("ald_share_last", {}) or {}
    except Exception:
        print(f"{ROBOT_NAME}: SHARE log pending (run share-log SQL)")
        return "pending", False
    def _age_hours(raw):
        if not raw:
            return 999.0
        try:
            when = datetime.fromisoformat(str(raw).replace("Z", "+00:00"))
            if when.tzinfo is None:
                when = when.replace(tzinfo=timezone.utc)
            return (datetime.now(timezone.utc) - when).total_seconds() / 3600
        except Exception:
            return 999.0
    if _age_hours(last.get("last_entry")) < 0.92:
        return "already_checked_this_hour", False
    hour = datetime.now(timezone.utc).hour
    ordered = [SHARE_TARGETS[(hour + i) % len(SHARE_TARGETS)]
               for i in range(len(SHARE_TARGETS))]
    for target in ordered:
        if _age_hours(last.get(target)) >= 24:
            _t, ok = safe_share_ping(
                slot=SHARE_TARGETS.index(target), opener=opener, live=live)
            if live:
                _share_log(target, "shared" if ok else "skipped",
                           "Hourly safe share by ALD STAFF" if ok
                           else "Share attempt failed; will retry later")
            return target, ok
    if live:
        _share_log("none", "skipped",
                   "No safe new place this hour (cooldown) - skipped, no spam")
    print(f"{ROBOT_NAME}: SHARE skipped (no safe place, cooldown)")
    return "none", False

def _bigrams(t):
    ws = words(t)
    return {" ".join(ws[i:i + 2]) for i in range(max(0, len(ws) - 1))}

def _credit_terms(story):
    low = (story or "").lower()
    terms = set()
    for m in re.findall(r"(?:photo|image|credit)\s*[:\-]\s*([^\n.]{3,60})", low):
        term = re.sub(r"\s+", " ", m).strip(" ,")
        if len(term) >= 3:
            terms.add(term)
    return terms

def train_learning(examples):
    """Learn ONLY from human/Muse decisions, never ALD STAFF's own.
    Bounded thresholds; one example teaches nothing. Returns profile."""
    profile = {"examples": 0, "trusted_hosts": set(), "risky_hosts": set(),
               "spam_phrases": set(), "photo_ok_terms": set(),
               "photo_risk_terms": set(), "dup_threshold": 0.82}
    rows = []
    for e in examples or []:
        if not isinstance(e, dict):
            continue
        who = str(e.get("decided_by") or "").strip().lower()
        if who in ("ald staff", "ald robot", "robot", "auto", "ald-robot"):  # Version 77: all robot work is ALD STAFF; old name still ignored
            continue  # never learn from itself (no feedback loop)
        status = str(e.get("status") or "").strip().lower()
        if status not in ("approved", "rejected"):
            continue
        rows.append(e)
    profile["examples"] = len(rows)
    host_ok, host_bad = Counter(), Counter()
    spam_bad, spam_ok = Counter(), Counter()
    photo_ok, photo_bad = Counter(), Counter()
    for e in rows:
        status = str(e.get("status")).lower()
        host = host_of(e.get("source_url") or "")
        if host:
            (host_ok if status == "approved" else host_bad)[host] += 1
        note = str(e.get("reject_note") or "").lower()
        text = (e.get("title") or "") + " " + (e.get("story") or "")
        if status == "approved":
            spam_ok.update(_bigrams(text))
        elif "spam" in note or "advertis" in note:
            spam_bad.update(_bigrams(text))
        if e.get("has_photo") or e.get("photo_hash"):
            if status == "approved":
                photo_ok.update(_credit_terms(e.get("story")))
            elif "photo" in note or "copyright" in note or "licence" in note \
                    or "license" in note:
                photo_bad.update(_credit_terms(e.get("story")))
    for host, n in host_ok.items():
        if n >= 5 and host_bad[host] == 0 and not trusted_host(host) \
                and not is_state_media(host):
            profile["trusted_hosts"].add(host)
    for host, n in host_bad.items():
        if n >= 3 and host_ok[host] == 0:
            profile["risky_hosts"].add(host)
    profile["spam_phrases"] = {p for p, n in spam_bad.items()
                                if n >= 3 and spam_ok[p] == 0}
    profile["photo_ok_terms"] = {t for t, n in photo_ok.items()
                                  if n >= 3 and photo_bad[t] == 0}
    profile["photo_risk_terms"] = {t for t, n in photo_bad.items()
                                    if n >= 2 and photo_ok[t] == 0}
    # Duplicate threshold from human duplicate rejections vs approved set.
    approved_rows = [e for e in rows if str(e.get("status")).lower() == "approved"][:300]
    sims = []
    for e in rows:
        if str(e.get("status")).lower() != "rejected":
            continue
        if "duplicate" not in str(e.get("reject_note") or "").lower():
            continue
        title = (e.get("title") or "").lower()
        best = 0.0
        for a in approved_rows:
            if a is e:
                continue
            best = max(best, SequenceMatcher(
                None, title, (a.get("title") or "").lower()).ratio())
        if best:
            sims.append(best)
    if len(sims) >= 3:
        profile["dup_threshold"] = min(0.82, max(0.60, min(sims) - 0.05))
    return profile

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

def editorial_hold_reason(title, story, category=""):
    """Mohammad-style judgement: return a hold reason or '' if it may pass.
    Neutral tone, attribution, sensitive-claim care, readable writing,
    category fit and an everyday-life link. Never approves by itself."""
    low = (title + " " + story).lower()
    story_low = story.lower()
    for pattern, reason in SENSITIVE_PATTERNS:
        if re.search(pattern, low):
            return reason
    if re.search(r"\b\d{1,2}[- ]year[- ]old (boy|girl|child)\b[^.]{0,60}\bnamed\b", low) or \
            re.search(r"\b(rape|sexual assault) victim\b[^.]{0,60}\bnamed\b", low):
        return "Privacy: named minor/victim - needs human check"
    if any(w in low for w in LOADED_WORDS):
        return "Loaded/partisan wording - needs neutral human check"
    if any(w in low for w in CERTAINTY_WORDS):
        return "Absolute certainty/prediction stated as fact - needs human check"
    if any(w in low for w in DIRECT_ADVICE):
        return "Direct medical/money advice - needs human check"
    if any(w in title.lower() for w in SENSATIONAL):
        return "Sensational headline - needs human check"
    if re.search(r"\b(today|yesterday|tomorrow)\b", story_low) and not re.search(
            r"\b\d{1,2} (january|february|march|april|may|june|july|august|"
            r"september|october|november|december) \d{4}\b", story_low):
        return "Relative date without a real date - needs human check"
    if re.search(r"\b(statistics show|study found|survey found|report found)\b",
                 story_low) and not any(a in story_low for a in ATTRIBUTION):
        return "Claim without attribution - needs human check"
    if len(words(title)) > 18:
        return "Headline too long to read clearly - needs human check"
    sentences = [x for x in re.split(r"[.!?]+", story) if len(words(x)) >= 4]
    if len(sentences) >= 3 and sum(len(words(x)) for x in sentences) / len(sentences) > 40:
        return "Sentences too long to read clearly - needs human check"
    cat = (category or "").strip().lower()
    text_words = set(words(title + " " + story))
    _cat_scores = {name.lower(): len(text_words & set(keys.split()))
                   for name, keys in _CATEGORY_WORDS}
    if cat in _cat_scores and _cat_scores[cat] == 0 and \
            max(_cat_scores.values(), default=0) >= 3:
        return "Category does not fit the story - needs human check"
    if cat in ("world", "others") and not (text_words & EVERYDAY_CONTEXT):
        return "No everyday-life context - needs human check"
    return ""

def finder_priority(item):
    """Mohammad-style finder order: USA/everyday-life first, then world
    stories with a clear everyday link; sensitive claims go last."""
    text = (item.get("title", "") + " " + item.get("summary", "")).lower()
    tw = set(words(text))
    score = 3 * len(tw & US_EVERYDAY) + 2 * len(tw & EVERYDAY_CONTEXT)
    if finder_category(item) != "World":
        score += 4
    if any(re.search(pat, text) for pat, _ in SENSITIVE_PATTERNS):
        score -= 10  # brought only to Waiting, judged last, held for human
    return score

UPDATE_MARKERS = ["update", "updated", "latest", "now confirmed", "confirmed",
                  "revised", "new figures", "rose to", "fell to", "increased to",
                  "decreased to", "announced", "officials now say"]
def auto_merge_candidate(title, story, other_title, other_story):
    """Same core event + genuine new fact => update candidate, not duplicate.
    Returns a short reason string or ''. Exact repeats return '' (reject).
    Version 54 (Tanvir): such an update is approved, not held, but only
    after every other check passes (trusted source, source match, own
    words, photo-safe, non-sensitive). Doubtful/sensitive still holds."""
    mine_t, other_t = set(words(title)), set(words(other_title))
    if not mine_t or not other_t:
        return ""
    title_overlap = len(mine_t & other_t) / max(1, min(len(mine_t), len(other_t)))
    my_ent = entities(title + " " + story)
    other_ent = entities(other_title + " " + other_story)
    shared_ent = my_ent & other_ent
    entity_overlap = len(shared_ent) / max(1, min(len(my_ent), len(other_ent)))
    same_event = (title_overlap >= 0.5 and (shared_ent or title_overlap >= 0.75)) or \
        (len(shared_ent) >= 2 and entity_overlap >= 0.5 and title_overlap >= 0.35)
    if not same_event:
        return ""
    new_numbers = numbers_in(title + " " + story) - numbers_in(other_title + " " + other_story)
    new_title_entities = entities(title) - other_ent
    low = (title + " " + story).lower()
    has_update = any(m in low for m in UPDATE_MARKERS)
    signals = []
    if new_numbers:
        signals.append("new number")
    if has_update:
        signals.append("update marker")
    if new_title_entities and (new_numbers or has_update):
        signals.append("new named detail")
    if not signals:
        return ""
    return "Auto-merge candidate (same core event, " + ", ".join(signals) + \
        ") - genuine update with new fact"

# Anti-hacker protection (41.16, Tanvir): hack/script/injection material
# in a submission is rejected, never executed, never repeated in logs.
# Safe self-fix only: re-check a broken/slow page once, clear the
# robot's own held-item memory, and report. The robot NEVER edits code,
# secrets, Admin settings or the live site by itself, and never tries
# to hack back or attack anyone.
_HACK_PATTERNS = [
    r"<\s*(script|iframe|object|embed|form)\b", r"javascript\s*:",
    r"\bon(error|click|load|mouseover)\s*=", r"data:text/html",
    r"\bunion\s+select\b", r"\bdrop\s+table\b", r"\bor\s+1\s*=\s*1\b",
    r"(\.\./){2,}", r"\b(admin|login)[-_ ]?(bypass|hack)\b",
    r"\b(brute[- ]?force|credential stuffing|phishing kit|keylogger|ransomware|malware)\b",
    r"https?://\S+\.(?:exe|apk|msi|bat|scr|ps1|sh)\b",
]
def hack_attempt_reason(title, story, source=""):
    text = (str(title or "") + " " + str(story or "") + " " + str(source or "")).lower()
    if any(re.search(pat, text) for pat in _HACK_PATTERNS):
        return "Security: hack/script/injection material in the submission"
    return ""

def safe_self_fix(check_fn, retries=1):
    """Safe self-fix: re-check once; report recovered or still broken.
    Never edits code/secrets/live site. Returns (warnings, actions)."""
    warnings = list(check_fn() or [])
    actions = []
    for _ in range(max(0, int(retries))):
        if not warnings:
            break
        actions.append("re-checked once (safe self-fix)")
        again = list(check_fn() or [])
        if not again:
            actions.append("recovered on re-check, no code changed")
            return [], actions
        warnings = again
    if warnings:
        actions.append("still broken after re-check, reported for human fix, no code changed")
    return warnings, actions

def personal_contact_reason(story):
    """Real personal contact only. News numbers (dates, amounts,
    measurements, statistics) must NOT trigger this (Version 48:
    a tanker story with 3.5m / 7,333-ton / 648,000 litres was
    wrongly rejected). Phone needs a phone-shaped grouping or an
    explicit call/contact context."""
    text = str(story or "")
    if re.search(r"[\w.+-]+@[\w-]+\.[A-Za-z]{2,}", text):
        return "Personal contact details in the story"
    phone_patterns = [
        r"\+\d{1,3}[\s.-]\(?\d{2,4}\)?[\s.-]\d{3,4}[\s.-]\d{3,4}\b",  # +880 1712 345 678
        r"\b\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b",                      # 555-123-4567
        r"\b01\d{9}\b",                                                      # BD mobile
        r"\b(?:call|phone|whatsapp|contact|tel|mobile)\b[^.\n]{0,30}?(?:\+?\d[\d\s().-]{7,}\d)",
    ]
    if any(re.search(pat, text, re.I) for pat in phone_patterns):
        return "Personal contact details in the story"
    if re.search(r"\b\d{1,5}\s+[A-Z][a-z]+\s+(Street|St|Avenue|Ave|Road|Rd)\b", text):
        return "Personal contact details in the story"
    return ""

def judge(sub, approved, source_text="__FETCH__", source_status=None, learning=None,
          corroboration="__FETCH__"):
    """Return (verdict, reason). verdict: approve / reject / hold.

    corroboration: "__FETCH__" (live run: look for trusted confirmation
    only when the source link itself is the problem), a list of trusted
    feed items (tests), or [] for none. When source_text is injected
    (tests) no network corroboration is fetched unless a list is given.
    """
    _live_fetch = source_text == "__FETCH__"
    if not isinstance(sub, dict) or not all(
            isinstance(sub.get(k), str) for k in ("title", "story", "source_url")):
        return "hold", "Bug: malformed submission fields"
    learn = learning or {}
    title = sub["title"].strip()
    story = sub["story"].strip()
    source = sub["source_url"].strip()
    low = (title + " " + story).lower()
    # --- anti-hacker + bug / broken-submission detection ---
    _hack = hack_attempt_reason(title, story, source)
    if _hack:
        return "reject", _hack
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

    _contact = personal_contact_reason(story)
    if _contact:
        return "reject", _contact
    if re.search(r"\b(password|passwd|one[- ]time code|otp|api[_ -]?key|"
                 r"secret key|private key|seed phrase|recovery phrase)\b"
                 r"[^.]{0,40}[:=]", low) or "-----begin" in low:
        return "reject", "Security: secret/password material in the story"
    if re.search(r"https?://\S+\.(?:exe|apk|msi|bat|scr|ps1)\b", low):
        return "reject", "Security: executable download link"
    _spam_score, _spam_signals = spam_score(title, story)
    if _spam_score >= 6 or low.count("http") > 3:
        return "reject", "Spam or advertising"
    if any(p in low for p in learn.get("spam_phrases", ())):
        return "reject", "Spam pattern learned from human decisions"
    if _spam_score >= 4:
        return "hold", "Possible promotion/spam - needs human check"
    if not source:
        return "reject", "No trusted source link"
    # Robot-found news must never self-approve on one source (41.3).
    if str(sub.get("name") or "").strip() in (ROBOT_NAME, FINDER_NAME) and \
            "checked this against reporting from" not in low:
        return "hold", "Robot-found news without two-source check"
    if len(title) < 15 or len(story) < 250:
        return "hold", "Too short to verify safely"
    if not normalize_category(sub.get("category")):
        return "hold", "Unknown category"

    # Duplicate training: canonical source, headline, story phrases,
    # same core event (entities+numbers), reused photo fingerprint.
    _update_candidate = ""
    _dup_threshold = learn.get("dup_threshold", 0.82)
    _my_title_words = set(words(title))
    _my_entities = entities(title + " " + story)
    _my_numbers = numbers_in(title + " " + story)
    _my_photo = photo_fingerprint(sub)
    for a in approved:
        if not isinstance(a, dict):
            continue
        # 9.9.56: a duplicate of a Hold item is NOT already-published;
        # say so honestly (Houthis/cricket cases, Tanvir check).
        _dup_reason = ("Duplicate: same source/core news already in Hold; "
                       "no new information."
                       if str(a.get("status") or "").lower() == "hold"
                       else "Duplicate of already-published story")
        if norm_url(source) and norm_url(source) == norm_url(a.get("source_url")):
            return "reject", _dup_reason
        _other_title = a.get("title") or ""
        _other_story = a.get("story") or a.get("excerpt") or ""
        _merge = auto_merge_candidate(title, story, _other_title, _other_story)
        if _merge:
            # Version 54: genuine update (new number / update marker / new
            # named detail) is approved instead of held -- but never as a
            # shortcut. Exact copy of the existing story still rejects,
            # a reused photo still holds, and all later checks (trusted
            # source, source match, copied text, photo, sensitive) must
            # still pass before the final approve below.
            _mine_w, _theirs_w = set(words(story)), set(words(_other_story))
            if _mine_w and _theirs_w and len(_theirs_w) >= 15 and \
                    len(_mine_w & _theirs_w) / min(len(_mine_w), len(_theirs_w)) >= 0.65:
                return "reject", _dup_reason
            _my_sh2 = shingles(words(story), 5)
            if _my_sh2 and len(_my_sh2 & shingles(words(_other_story), 5)) / len(_my_sh2) >= 0.35:
                return "reject", _dup_reason
            if _my_photo and _my_photo == photo_fingerprint(a):
                return "hold", "Same photo used in another story - needs human check"
            _update_candidate = _merge
            continue
        if SequenceMatcher(None, title.lower(), _other_title.lower()).ratio() >= _dup_threshold:
            return "reject", _dup_reason
        _other_title_words = set(words(_other_title))
        _title_overlap = (len(_my_title_words & _other_title_words)
                          / max(1, min(len(_my_title_words), len(_other_title_words))))
        if _title_overlap >= 0.85 and len(_my_title_words) >= 4:
            return "reject", _dup_reason
        other = a.get("story") or a.get("excerpt") or ""
        _story_overlap = 0.0
        if other:
            mine, theirs = set(words(story)), set(words(other))
            if mine and theirs:
                _story_overlap = len(mine & theirs) / min(len(mine), len(theirs))
            if _story_overlap >= 0.65 and len(theirs) >= 15:
                return "reject", _dup_reason
            _my_sh = shingles(words(story), 5)
            if _my_sh and len(_my_sh & shingles(words(other), 5)) / len(_my_sh) >= 0.35:
                return "reject", _dup_reason
        _other_entities = entities(_other_title + " " + other)
        _entity_overlap = (len(_my_entities & _other_entities)
                           / max(1, min(len(_my_entities), len(_other_entities))))
        _shared_numbers = _my_numbers & numbers_in(_other_title + " " + other)
        if len(_my_entities & _other_entities) >= 2 and _entity_overlap >= 0.6 \
                and _shared_numbers and _title_overlap >= 0.35:
            if _story_overlap >= 0.35 and len(words(other)) >= 15:
                return "reject", _dup_reason
            return "hold", "Possible duplicate (same core event) - needs human check"
        if _my_photo and _my_photo == photo_fingerprint(a):
            if _title_overlap >= 0.5:
                return "reject", "Duplicate story with reused photo"
            return "hold", "Same photo used in another story - needs human check"

    def _link_problem(reason):
        """Version 76: link problem alone must not hold TRUE news.

        If other trusted sources confirm the same core event, approve
        when editorial/photo/copy checks pass (sensitive still holds).
        Unconfirmed news still holds with the original reason.
        """
        if isinstance(corroboration, list):
            _hosts, _ctext = trusted_corroboration(title, story, corroboration)
        elif corroboration == "__FETCH__" and _live_fetch:
            _hosts, _ctext = trusted_corroboration(title, story, None)
        else:
            return "hold", reason
        if not _hosts:
            return "hold", reason + " - not confirmed by other trusted sources yet"
        _editorial = editorial_hold_reason(title, story, sub.get("category") or "")
        if _editorial:
            return "hold", _editorial
        _photo_problem = photo_problems(sub, title, story, learn)
        if _photo_problem:
            return "hold", _photo_problem
        _sw, _cw = words(story), words(_ctext)
        if _sw and _cw and shingles(_sw, 20) & shingles(_cw, 20):
            return "reject", "Long copied passage from the source"
        _sh = shingles(_sw)
        if _sh and _cw and len(_sh & shingles(_cw)) / len(_sh) > 0.25:
            return "reject", "Copied text from the source"
        # A headline naming the same event as confirming headlines is
        # not copied text by itself; copied passages above still reject.
        return "approve", ("True news confirmed by trusted source(s) " +
                           ", ".join(sorted(_hosts)) +
                           "; source link problem does not hold it, own "
                           "words, not a duplicate, neutral and attributed")

    host = host_of(source)
    if host in learn.get("risky_hosts", ()):
        return "hold", "Source repeatedly rejected by human reviewers"
    if not trusted_host(host, learn.get("trusted_hosts", ())) and (host.startswith("xn--") or ".xn--" in host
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
    if is_state_media(host) and "checked this against reporting from" not in low:
        return _link_problem("State-media source needs non-state corroboration")
    if not trusted_host(host, learn.get("trusted_hosts", ())):
        return _link_problem("Source is not on the trusted list")
    # Version 75.1: Reuters is a trusted domain - no link opening/verify
    # needed (Reuters blocks the robot with HTTP 401). All other checks
    # still run, and sensitive news (e.g. deaths) still Holds for a human.
    if host=="reuters.com" or host.endswith(".reuters.com"):
        _editorial = editorial_hold_reason(title, story, sub.get("category") or "")
        if _editorial:
            return "hold", _editorial
        _photo_problem = photo_problems(sub, title, story, learn)
        if _photo_problem:
            return "hold", _photo_problem
        return "approve", "Trusted Reuters source (no link verify needed), own words, not a duplicate, neutral and attributed"
    # Version 9.8: finder brief already corroborated by two trusted
    # feeds (marker names both) approves on that evidence - fetching
    # the source page (often bot-walled) must not hold it forever.
    # Editorial/photo/duplicate checks above still apply.
    if str(sub.get("name") or "").strip() in (ROBOT_NAME, FINDER_NAME):
        _feed_names = [n for n, _u in FINDER_FEEDS if n.lower() in low]
        if "checked this against reporting from" in low and len(_feed_names) >= 2:
            _editorial = editorial_hold_reason(title, story, sub.get("category") or "")
            if _editorial:
                return "hold", _editorial
            _photo_problem = photo_problems(sub, title, story, learn)
            if _photo_problem:
                return "hold", _photo_problem
            return "approve", ("ALD STAFF two-source trusted-feed brief, "
                               "own words, not a duplicate, neutral and attributed")
    if source_text == "__FETCH__":
        source_text, source_status = fetch_source(
            source, learn.get("trusted_hosts", ()))
    if not source_text:
        if source_status in (404, 410):
            return _link_problem(f"Bug: broken source link (HTTP {source_status})")
        return _link_problem("Source page could not be opened to verify"
                        + (f" (HTTP {source_status}, retried alternate ways)" if source_status else " (retried alternate ways)"))

    # Story must match the source (title keywords present there)...
    tw = set(words(title))
    sw = set(words(source_text))
    if len(source_text) < 200 or any(b in source_text.lower() for b in BOTWALL):
        return _link_problem("Source page could not be read fully to verify")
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
    _photo_problem = photo_problems(sub, title, story, learn)
    if _photo_problem:
        return "hold", _photo_problem
    _editorial = editorial_hold_reason(title, story, sub.get("category") or "")
    if _editorial:
        return "hold", _editorial
    if _update_candidate:
        return "approve", ("Update approved: " + _update_candidate +
                           "; trusted source, matches source, own words, "
                           "photo-safe, neutral and attributed")
    return "approve", "Trusted source, matches source, own words, not a duplicate, neutral and attributed"

# --- news finder merged into ALD STAFF (41.3) ---
# One robot, two jobs: find (all day) + review (hourly, 9.9.72).
# Finder submits to the Waiting queue only; it never publishes directly
# and never copies source text, headlines or photos.
FINDER_FEEDS = [
    ("BBC", "https://feeds.bbci.co.uk/news/world/rss.xml"),
    ("DW", "https://rss.dw.com/rdf/rss-en-world"),
    ("Al Jazeera", "https://www.aljazeera.com/xml/rss/all.xml"),
    ("UN News", "https://news.un.org/feed/subscribe/en/news/all/rss.xml"),
    ("NPR", "https://feeds.npr.org/1001/rss.xml"),
    ("The Guardian", "https://www.theguardian.com/world/rss"),
    # Version 9.9.1: everyday-life feeds too (money/health/weather/
    # jobs/consumer), so clear non-sensitive news is found daily.
    ("BBC", "https://feeds.bbci.co.uk/news/business/rss.xml"),
    ("BBC", "https://feeds.bbci.co.uk/news/health/rss.xml"),
    ("BBC", "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml"),
    ("BBC", "https://feeds.bbci.co.uk/news/education/rss.xml"),
    ("BBC", "https://feeds.bbci.co.uk/news/technology/rss.xml"),
    ("The Guardian", "https://www.theguardian.com/money/rss"),
    ("The Guardian", "https://www.theguardian.com/business/rss"),
    ("DW", "https://rss.dw.com/rdf/rss-en-bus"),
    ("NPR", "https://feeds.npr.org/1017/rss.xml"),
]
FINDER_MAX_PER_RUN = 1  # per minute check only; all day, no daily/time cap
FINDER_EMAIL = "americalifedaily@gmail.com"  # site inbox, never published/logged
_CATEGORY_WORDS = [
    ("Weather & Health", "storm flood hurricane earthquake wildfire heat cold snow rain virus disease health hospital vaccine outbreak weather climate"),
    ("Money & Benefits", "inflation prices economy jobs wages tax benefit pension market trade bank cost rent fuel"),
    ("Jobs & Immigration", "immigration visa migrant border asylum workers unemployment hiring labour labor"),
    ("Consumer Alerts", "recall safety warning product food contamination scam fraud consumer"),
]
_CATEGORY_ANGLE = {
    "Weather & Health": "For everyday life, the practical point is safety first: follow local official guidance, check travel and school plans, and do not rely on social media rumours while conditions are still changing.",
    "Money & Benefits": "For everyday life, readers should watch what this means for prices, bills, wages and household budgets, and check official pages before making money decisions based on early reports.",
    "Jobs & Immigration": "For everyday life, people affected should check official government guidance for dates and documents, because rules and deadlines can differ by country and status.",
    "Consumer Alerts": "For everyday life, readers who bought or use the item involved should follow the official safety advice and keep receipts or packaging until the guidance is clear.",
    "World": "For everyday life, the wider effect may be felt through travel, energy and food prices, safety advice, or family living in the region, so official updates matter more than early speculation.",
}

def _strip_html(t):
    # 9.9.27: decode entities (&#039; -> ') even double-encoded, so
    # story text never shows raw HTML entities to readers.
    t = _html.unescape(_html.unescape(t or ""))
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", t)).strip()

def parse_feed(xml_text, source_name):
    """Parse RSS/RDF/Atom into plain items. Returns [] on any bad feed."""
    try:
        root = ET.fromstring(xml_text)
    except Exception:
        return []
    items = []
    for node in root.iter():
        if node.tag.rsplit("}", 1)[-1] not in ("item", "entry"):
            continue
        got = {}
        for child in node:
            tag = child.tag.rsplit("}", 1)[-1]
            if tag in ("title", "link", "description", "summary", "pubDate", "published", "updated"):
                val = _strip_html(child.text or child.get("href") or "")
                if val and tag not in got:
                    got[tag] = val
        title, link = got.get("title", ""), got.get("link", "")
        if title and link.startswith("https://") and trusted_host(host_of(link)):
            items.append({"title": title, "link": link,
                          "summary": got.get("description") or got.get("summary") or "",
                          "source_name": source_name})
    return items[:30]

def fetch_feed(url, opener=None):
    req = urllib.request.Request(url, headers={"User-Agent": next_browser_user_agent(), "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5", "Accept-Language": "en-US,en;q=0.9"})
    try:
        if opener:
            raw = opener(req)
        else:
            with urllib.request.urlopen(req, timeout=15) as r:
                raw = r.read(600000)
        if isinstance(raw, bytes) and raw[:2] == b"\x1f\x8b":
            raw = gzip.decompress(raw)
        return raw.decode("utf-8", "replace") if isinstance(raw, bytes) else str(raw)
    except Exception:
        return ""

def _topic_words(item, limit=6):
    return [w for w, _ in Counter(words(item["title"] + " " + item.get("summary", ""))).most_common(limit)]

def finder_category(item):
    text = set(words(item["title"] + " " + item.get("summary", "")))
    best, score = "World", 0
    for cat, keys in _CATEGORY_WORDS:
        hit = len(text & set(keys.split()))
        if hit > score:
            best, score = cat, hit
    return best if score >= 2 else "World"

def corroborators_relaxed(item, all_items):
    """9.9.69 full automation: below daily minimum, a second trusted
    feed sharing a named entity + 2 topic words still confirms the
    core event (sensitive/duplicate/photo checks unchanged)."""
    mine_e, mine_w = entities(item["title"]), set(_topic_words(item, 10))
    out = []
    for other in all_items:
        if other["source_name"] == item["source_name"] or other["link"] == item["link"]:
            continue
        if (mine_e & entities(other["title"])) and len(mine_w & set(_topic_words(other, 10))) >= 2:
            if other["source_name"] not in [o["source_name"] for o in out]:
                out.append(other)
    return out

def corroborators(item, all_items):
    """Other trusted feeds carrying the same core event (entities+topic)."""
    mine_e, mine_w = entities(item["title"]), set(_topic_words(item, 10))
    out = []
    for other in all_items:
        if other["source_name"] == item["source_name"] or other["link"] == item["link"]:
            continue
        shared_e = mine_e & entities(other["title"])
        shared_w = mine_w & set(_topic_words(other, 10))
        if len(shared_w) >= 3 and (shared_e or len(shared_w) >= 4):
            if other["source_name"] not in [o["source_name"] for o in out]:
                out.append(other)
    return out

# --- Version 76: true-news corroboration when the source link fails ---
_CORRO_CACHE = {}

def parse_corroboration_feed(xml_text):
    """Feed items from TRUSTED hosts only (Google News <source url=>
    counts; state media never counts). Returns [] on any bad feed."""
    out = []
    try:
        root = ET.fromstring(xml_text)
    except Exception:
        return out
    for node in root.iter():
        if node.tag.rsplit("}", 1)[-1] not in ("item", "entry"):
            continue
        got, src_url, src_name = {}, "", ""
        for child in node:
            tag = child.tag.rsplit("}", 1)[-1]
            if tag == "source":
                src_url = child.get("url") or ""
                src_name = _strip_html(child.text or "")
            elif tag in ("title", "link", "description", "summary"):
                val = _strip_html(child.text or child.get("href") or "")
                if val and tag not in got:
                    got[tag] = val
        title = got.get("title", "")
        if src_name and title.endswith(" - " + src_name):
            title = title[: -len(" - " + src_name)].strip()
        host = host_of(src_url) or host_of(got.get("link", ""))
        if title and trusted_host(host):
            out.append({"title": title, "summary": got.get("description")
                        or got.get("summary") or "", "host": host,
                        "link": got.get("link", "")})
    return out[:60]

def fetch_corroboration_items(title, story, opener=None):
    """Trusted-feed items about this headline: Google News RSS search
    (filtered to trusted hosts) + the finder trusted feeds, cached
    10 minutes per query so source sites are never hammered."""
    query = " ".join(words(title)[:8])
    if not query:
        return []
    now = time.monotonic()
    hit = _CORRO_CACHE.get(query)
    if hit and now - hit[0] < 600:
        return hit[1]
    # 9.9.5: finder feeds are cached 10 min and shared by every query
    # (they were re-fetched for every held item, ~18s each), and all
    # feeds load in parallel. Only the Google News search is per-title.
    finder_items = _CORRO_CACHE.get("__finder_feeds__")
    if not finder_items or now - finder_items[0] >= 600:
        urls = [u for _n, u in FINDER_FEEDS]
        if opener is not None:
            raws = [fetch_feed(u, opener=opener) for u in urls]
        else:
            with ThreadPoolExecutor(max_workers=8) as pool:
                raws = list(pool.map(fetch_feed, urls))
        got = []
        for raw in raws:
            try:
                got += parse_corroboration_feed(raw)
            except Exception:
                continue
        finder_items = (now, got)
        _CORRO_CACHE["__finder_feeds__"] = finder_items
    gnews = ("https://news.google.com/rss/search?q=" +
             urllib.parse.quote(query) + "&hl=en-US&gl=US&ceid=US:en")
    # Second search on the named entities + numbers, so a headline
    # written in different words still finds the same event.
    ent = " ".join(sorted(entities(title))[:3])
    nums = " ".join(sorted(numbers_in(title))[:2])
    urls = [gnews]
    if ent:
        urls.append("https://news.google.com/rss/search?q=" +
                    urllib.parse.quote((ent + " " + nums).strip()) +
                    "&hl=en-US&gl=US&ceid=US:en")
    if opener is not None:
        raws = [fetch_feed(u, opener=opener) for u in urls]
    else:
        with ThreadPoolExecutor(max_workers=2) as pool:
            raws = list(pool.map(fetch_feed, urls))
    items = list(finder_items[1])
    for raw in raws:
        try:
            items += parse_corroboration_feed(raw)
        except Exception:
            continue
    _CORRO_CACHE[query] = (now, items)
    return items

def trusted_corroboration(title, story, items=None, opener=None):
    """(hosts, confirming_text) if other trusted sources confirm the
    same core event: >=2 different trusted hosts, or 1 wire/official
    host, matching headline words + entities + headline numbers.
    ([], '') when unconfirmed - never a guess."""
    if items is None:
        items = fetch_corroboration_items(title, story, opener=opener)
    tw = set(words(title))
    if not tw:
        return [], ""
    my_ent = entities(title + " " + story)
    my_nums = numbers_in(title)
    hosts, texts = set(), []
    for it in items or []:
        if not isinstance(it, dict):
            continue
        host = (it.get("host") or host_of(it.get("link", ""))).lower()
        if not trusted_host(host):
            continue
        itext = (it.get("title", "") + " " + it.get("summary", ""))
        iw = set(words(itext))
        overlap = len(tw & iw) / len(tw)
        shared_ent = my_ent & entities(itext)
        if overlap < 0.50 or not (shared_ent or overlap >= 0.70):
            continue
        if my_nums:
            inums = numbers_in(itext)
            if len(my_nums & inums) / len(my_nums) < 0.5:
                continue
        # bbc.com + bbc.co.uk (etc.) are ONE publisher, not two sources.
        root = host
        for suf in (".co.uk", ".com.au", ".co.nz", ".com.sa"):
            if root.endswith(suf):
                root = root[: -len(suf)] + ".com"
                break
        hosts.add(root)
        texts.append(itext)
    wire_official = SOURCE_TIERS["wire"] | SOURCE_TIERS["official"]
    if len(hosts) >= 2 or any(
            h == d or h.endswith("." + d)
            for h in hosts for d in wire_official):
        return hosts, " ".join(texts)
    return [], ""

def own_words_check(text, source_text):
    """(ok, longest_copied_run, copied_ratio). Own words means no copied
    4-word run and at most 10% copied 4-word phrases vs the source."""
    mine, src = words(text), words(source_text)
    if not mine or not src:
        return True, 0, 0.0
    src_sh = shingles(src, 4)
    my_sh = shingles(mine, 4)
    ratio = len(my_sh & src_sh) / max(1, len(my_sh))
    # Longest copied run (bounded DP; briefs and summaries are short).
    best, prev = 0, [0] * (len(src) + 1)
    for w in mine:
        cur = [0] * (len(src) + 1)
        for j, sw in enumerate(src, 1):
            if w == sw:
                cur[j] = prev[j - 1] + 1
                best = max(best, cur[j])
        prev = cur
    return (best < 4 and ratio <= 0.10), best, ratio

_LEADS = [
    "{who} are in focus after fresh reports about {topic} reached readers today.",
    "Attention has turned to {who} as reporting about {topic} developed today.",
    "A developing story about {topic} has put {who} at the centre of attention.",
]
_CAUTIONS = [
    "Details in early reporting often change, so first claims should be treated carefully until officials confirm them.",
    "Because early reports can be incomplete, readers should wait for confirmed updates before treating every detail as settled fact.",
    "The picture may still change as more information is confirmed, and unconfirmed claims should not be shared as fact.",
]

_CATEGORY_SLUGS = {
    "Weather & Health": "weather-health",
    "Money & Benefits": "money-benefits",
    "Jobs & Immigration": "jobs-immigration",
    "Consumer Alerts": "consumer-alerts",
    "World": "world",
}
_SYNONYMS = {
    "says": "reports", "said": "reported", "opens": "launches",
    "opened": "launched", "new": "fresh", "aimed": "intended",
    "boosting": "increasing", "grows": "increases", "growing": "rising",
    "planned": "scheduled", "after": "following", "before": "ahead of",
    "officials": "authorities", "issued": "gave", "flooded": "inundated",
    "flooding": "inundation", "brought": "delivered", "brings": "delivers",
    "hits": "strikes", "hit": "struck", "shows": "indicates",
    "show": "indicate", "announced": "confirmed", "announces": "confirms",
    "expected": "anticipated", "plans": "intends", "plan": "intention",
    "over": "more than", "about": "around", "nearly": "almost",
    "return": "comeback", "towns": "communities", "warnings": "alerts",
    "unveiled": "revealed", "courting": "seeking", "tourists": "visitors",
    "strengthens": "deepens", "ties": "relations", "sanctions": "restrictions",
    "international": "global", "foreign": "overseas", "currency": "money",
    "near": "close to", "border": "frontier", "heavy": "strict",
    "found": "discovered", "expected": "anticipated", "possible": "potential",
    "supporters": "backers", "block": "close", "resume": "restart",
    "accuses": "blames", "firing": "launching", "forced": "compelled",
    "amid": "during", "funding": "financing", "cuts": "reductions",
    "children": "youngsters", "blessing": "message", "prays": "speaks",
    "search": "look", "survivors": "surviving residents",
}

def _paraphrase(text, insert=True):
    """Facts in own wording: synonym swaps break copied runs while
    keeping names, places and numbers exact."""
    def swap(m):
        w = m.group(0)
        r = _SYNONYMS.get(w.lower())
        if not r:
            return w
        return r.capitalize() if w[:1].isupper() else r
    out = re.sub(r"[A-Za-z]+", swap, _strip_html(text or ""))
    out = re.sub(r"\s+", " ", out).strip(" .")
    out = re.sub(r"\ba ([aeiou])", r"an \1", out)
    # 9.9.27: natural attribution at sentence END only — never insert
    # "according to reports," mid-sentence (broke grammar).
    if insert and len(out.split()) > 8:
        out = out + ", reports say"
    return out

def compose_candidate(item, others):
    """Readable original brief from two trusted feeds' facts only.
    No copied sentences/headline/photo. Category is the DB slug
    (Version 9.8 fix: labels violated the category check constraint,
    so every finder submit failed silently and nothing published)."""
    if not others:
        return None  # two trusted sources or nothing
    names = sorted({item["source_name"]} | {o["source_name"] for o in others})
    cat = finder_category(item)
    headline = _paraphrase(item["title"], insert=False)
    headline = re.sub(r",?\s+(army|officials|authorities|police)\s+reports?$",
                      "", headline, flags=re.I).strip()
    if headline.lower() == item["title"].strip().lower():
        headline = headline + ": What We Know So Far"
    if len(headline) > 150:
        headline = headline[:147].rsplit(" ", 1)[0]
    facts = []
    for src in [item] + list(others):
        for sent in re.split(r"(?<=[.!?])\s+", _strip_html(src.get("summary", ""))):
            sent = sent.strip()
            if len(words(sent)) >= 6:
                facts.append(_paraphrase(sent))
    # De-duplicate near-identical fact sentences from the two feeds.
    uniq = []
    for f in facts:
        if not any(len(set(words(f)) & set(words(u))) /
                   max(1, min(len(words(f)), len(words(u)))) >= 0.8
                   for u in uniq):
            uniq.append(f)
    while len(uniq) > 1 and sum(len(u.split()) for u in uniq) > 70:
        uniq.pop()
    lead = headline
    story = (
        f"{lead[0].upper() + lead[1:] if lead else lead}. "
        + (". ".join(uniq[:3]) + ". " if uniq else "")
        + ("Figures differ between sources and are not confirmed yet, "
           "so this brief does not choose one number over another. "
           if len({tuple(sorted(numbers_in(x["title"] + " " + x.get("summary", ""))))
                   for x in [item] + list(others)
                   if numbers_in(x["title"] + " " + x.get("summary", ""))}) > 1
           else "")
        + f"ALD STAFF checked this against reporting from "
          f"{' and '.join(names)}, and the same core event appears in "
          f"more than one trusted source. "
        + _CATEGORY_ANGLE[cat] + " "
        + "What is not confirmed yet is any detail beyond the two-source core event above. Early details can change, so readers should follow official "
          "updates and treat unconfirmed claims carefully. "
        + f"Prepared on {date.today().strftime('%d %B %Y')} Asia/Riyadh "
          f"time. America Life Daily will update this story when "
          f"confirmed new information becomes available, and the full "
          f"original reporting is in the source link shown here.")
    evidence = " ".join([item["title"], item.get("summary", "")] +
                        [o["title"] + " " + o.get("summary", "") for o in others])
    _ok, _run, _ratio = own_words_check(headline + " " + story, evidence)
    if _run >= 8 or _ratio > 0.35:
        return None  # copied wording slipped in: drop, never submit
    if not (80 <= len(story.split()) <= 190):
        return None
    return {"title": headline, "category": _CATEGORY_SLUGS.get(cat, "world"),
            "story": story, "source_url": item["link"], "photo_data": None,
            "name": FINDER_NAME, "sources": names}

def _is_duplicate(candidate, known):
    for a in known:
        if not isinstance(a, dict):
            continue
        if norm_url(candidate["source_url"]) == norm_url(a.get("source_url")):
            return True
        other = a.get("title") or ""
        if other and SequenceMatcher(None, candidate["title"].lower(),
                                     other.lower()).ratio() >= 0.82:
            return True
        mine, theirs = set(words(candidate["title"])), set(words(other))
        if mine and theirs and len(mine & theirs) / min(len(mine), len(theirs)) >= 0.85:
            return True
        # Same core event already known (e.g. robot brought it earlier):
        known_text = other + " " + (a.get("story") or a.get("excerpt") or "")
        if len(mine & set(words(known_text))) >= 3 and \
                entities(candidate["title"]) & entities(known_text):
            return True
    return False

# --- Version 9.9.6: finder photo with credit + daily minimum 2 ---
# Tanvir: robot must bring at least 2 news a day, with photo. Source
# photos are NEVER copied (copyright/AdSense). The photo comes from
# Wikimedia Commons free-license files only, credit printed in story.
FINDER_DAILY_MIN = 2
_FEED_CACHE = {}

def _riyadh_today():
    return (datetime.now(timezone.utc).timestamp() + 3 * 3600)

def _staff_today_count(known):
    """ALD STAFF items already approved/pending today (Asia/Riyadh)."""
    import datetime as _dt
    today = _dt.datetime.utcfromtimestamp(_riyadh_today()).date()
    n = 0
    for a in known or []:
        if not isinstance(a, dict):
            continue
        if str(a.get("name") or "").strip() != FINDER_NAME:
            continue
        if str(a.get("status") or "").lower() in ("rejected", "hold"):
            continue
        raw = str(a.get("approved_at") or a.get("created_at") or "")
        try:
            when = _dt.datetime.fromisoformat(raw.replace("Z", "+00:00"))
            if when.tzinfo is None:
                when = when.replace(tzinfo=timezone.utc)
            day = _dt.datetime.utcfromtimestamp(
                when.timestamp() + 3 * 3600).date()
        except Exception:
            continue
        if day == today:
            n += 1
    return n

# Version 9.9.9: Commons search is AND-based, so long fallback
# phrases ("city skyline street") return zero files. Simple
# one/two-word fallbacks, tried in order, always labelled
# "Representative photo" with credit.
# 9.9.32 LOCKED approved topic photo bank: small, licence-checked
# Wikimedia queries only (licence verified per file in finder_photo).
_PHOTO_FALLBACK = {
    "Money & Benefits": ["bank building", "city bank", "money"],
    "money-benefits": ["bank building", "city bank", "money"],
    "Weather & Health": ["storm clouds", "rain clouds", "sky"],
    "weather-health": ["storm clouds", "rain clouds", "sky"],
    "Jobs & Immigration": ["airport travellers", "airport queue",
                           "airport"],
    "jobs-immigration": ["airport travellers", "airport queue",
                         "airport"],
    "Consumer Alerts": ["supermarket aisle", "supermarket", "shopping"],
    "consumer-alerts": ["supermarket aisle", "supermarket", "shopping"],
    "World": ["city skyline", "city street", "skyline"],
    "world": ["city skyline", "city street", "skyline"],
    "top-headlines": ["city skyline", "city street", "skyline"],
    "others": ["city skyline", "city street", "skyline"],
}
_PHOTO_TOPIC_BANK = (
    # 9.9.34 photo-topic match: specific topics before generic bank,
    # so an underwater-vehicle story never reuses a leaders/flag photo.
    (("underwater vehicle", "autonomous underwater", "submersible",
      "submarine", "deep-dive", "deep dive", "naval", "warship"),
     ["autonomous underwater vehicle", "underwater vehicle",
      "submersible", "submarine sea"]),
    (("sea", "ocean", "ship", "port", "coast"),
     ["sea ship", "ocean waves", "port ship"]),
    (("econom", "gdp", "inflation", "bank", "market", "trade",
      "export", "agriculture", "farm"), ["bank building", "farm field",
                                         "city bank"]),
    (("weather", "storm", "rain", "flood", "snow", "heat"),
     ["storm clouds", "rain clouds", "sky"]),
    (("health", "hospital", "doctor", "vaccine", "disease"),
     ["hospital building", "doctor", "health"]),
    (("education", "school", "student", "university", "exam"),
     ["school building", "students classroom", "university"]),
    (("technology", "computer", "phone", "internet", "software"),
     ["computer", "smartphone", "technology"]),
    (("city", "town", "street", "traffic"),
     ["city skyline", "city street", "skyline"]),
    (("flag", "country", "nation"), ["flag", "city skyline"]),
    (("map", "border", "region"), ["map", "city skyline"]),
)
_PHOTO_BANK_CACHE = {}
# 9.9.40 LOCKED reusable ALD default news photo (Tanvir): used ONLY
# after story-specific + topic-matched credited photos fail. Relevant
# credited photo always wins; this never replaces a specific topic
# photo when one is available.
ALD_DEFAULT_PHOTO_CREDIT = "Representative photo: America Life Daily."
_ALD_DEFAULT_PHOTO_CACHE = None
def _default_news_photo(opener=None):
    global _ALD_DEFAULT_PHOTO_CACHE
    if _ALD_DEFAULT_PHOTO_CACHE:
        return _ALD_DEFAULT_PHOTO_CACHE, ALD_DEFAULT_PHOTO_CREDIT
    svg = ""
    here = pathlib.Path(__file__).resolve()
    for cand in (here.parents[2] / "assets/ald-default-news.svg",
                 here.parents[1] / "assets/ald-default-news.svg",
                 pathlib.Path("assets/ald-default-news.svg")):
        try:
            if cand.is_file():
                svg = cand.read_text(); break
        except Exception:
            pass
    if not svg:
        try:
            req = urllib.request.Request(
                "https://americalifedaily.online/assets/ald-default-news.svg",
                headers={"User-Agent": "AmericaLifeDaily-ALDSTAFF/1.0"})
            raw = opener(req) if opener else urllib.request.urlopen(req, timeout=12).read(200000)
            svg = raw.decode() if isinstance(raw, bytes) else str(raw)
        except Exception:
            return None, None
    m = re.search(r"data:image/jpeg;base64,([A-Za-z0-9+/=]+)", svg)
    if not m:
        return None, None
    try:
        raw = base64.b64decode(m.group(1), validate=True)
    except Exception:
        return None, None
    if len(raw) > 65000 or raw[:3] != b"\xff\xd8\xff":
        return None, None
    _ALD_DEFAULT_PHOTO_CACHE = "data:image/jpeg;base64," + m.group(1)
    return _ALD_DEFAULT_PHOTO_CACHE, ALD_DEFAULT_PHOTO_CREDIT

def _photo_queries(item):
    ent = []
    for w in item["title"].split():
        w = re.sub(r"[^A-Za-z-]", "", w).removesuffix("s") \
            if w.endswith("'s") else re.sub(r"[^A-Za-z-]", "", w)
        if w[:1].isupper() and len(w) > 2 and w.lower() not in (
                "has", "what", "why", "how", "the", "new", "after",
                "over", "under", "first", "says", "said"):
            ent.append(w)
    topic = [w for w in _topic_words(item, 8)
             if w not in {e.lower() for e in ent}]
    queries = []
    if ent:
        queries.append(" ".join(ent[:3] + topic[:2]))
        queries.append(" ".join(ent[:2] + topic[:2]))
        # 9.9.9: AND-search often returns 0 for long phrases
        # (Beirut flights/protests). Narrower tries still require
        # a title/description word match below, so relevance holds.
        # Place+topic before place alone: "Australia" alone returned
        # a random historical file for a social-media story.
        for t in topic[:3]:
            queries.append(ent[0] + " " + t)
        queries.append(" ".join(ent[:3]))
    if topic:
        queries.append(" ".join(topic[:3]))
        queries.append(" ".join(topic[:2]))
    if ent:
        queries.append(ent[0])
        if len(ent) > 1:
            queries.append(ent[1])
    seen, out = set(), []
    for q in queries:
        if len(q) > 3 and q.lower() not in seen:
            seen.add(q.lower()); out.append(q)
    return out

def _clean_credit(value):
    text = _strip_html(value or "")
    text = re.sub(r"\s+", " ", text).strip(" .,-")
    return text[:80]

def _shrink_photo(raw):
    """JPEG data URL <=~100KB, EXIF stripped. None if it cannot fit."""
    try:
        from PIL import Image
        import io
        img = Image.open(io.BytesIO(raw)).convert("RGB")
        # 9.9.29: triptych guard - white seams at thirds => keep the
        # centre panel only, one clean photo (Cuba ambassador case).
        if img.width >= 300 and img.width / max(1, img.height) >= 1.8:
            px = img.load()
            def _seam(sx):
                white = sum(1 for y in range(0, img.height, 4)
                            if min(px[sx, y]) > 235)
                return white / max(1, len(range(0, img.height, 4))) > 0.75
            if _seam(img.width // 3) and _seam(2 * img.width // 3):
                pw = img.width // 3
                img = img.crop((pw, 0, 2 * pw, img.height))
        img.thumbnail((850, 850))
        for quality in (72, 62, 52, 44, 38, 32):
            buf = io.BytesIO()
            img.save(buf, "JPEG", quality=quality, optimize=True)
            if buf.tell() <= 65000:  # 9.9.32 light photo ~60KB
                return ("data:image/jpeg;base64," +
                        base64.b64encode(buf.getvalue()).decode())
        return None
    except Exception:
        pass
    # No Pillow on the runner: accept a small JPEG only, EXIF segment
    # (APP1) removed so no GPS/metadata rides along.
    if raw[:2] != b"\xff\xd8" or len(raw) > 100000:
        return None
    out, i = bytearray(raw[:2]), 2
    while i + 4 <= len(raw) and raw[i] == 0xFF and raw[i + 1] != 0xDA:
        seg_len = int.from_bytes(raw[i + 2:i + 4], "big") + 2
        if raw[i + 1] != 0xE1:  # keep everything except APP1/EXIF
            out += raw[i:i + seg_len]
        i += seg_len
    out += raw[i:]
    if len(out) > 100000:
        return None
    return "data:image/jpeg;base64," + base64.b64encode(bytes(out)).decode()

def finder_photo(item, opener=None, allow_generic=True, allow_default=True):
    """(photo_data, credit) from Wikimedia Commons, free license only.
    (None, None) when no safe, relevant, credited photo is found -
    the finder then skips that story and keeps looking."""
    want = set(words(item["title"]))
    # Story-specific photo first; only if none is safe, a clearly
    # labelled representative category photo (never passed off as
    # the event itself), so a finder post is never photo-less.
    queries = [(q, False) for q in _photo_queries(item)]
    _low = (item.get("title", "") + " " + item.get("summary", "")).lower()
    for _keys, _bank in _PHOTO_TOPIC_BANK:
        if any(k in _low for k in _keys):
            queries += [(q, True) for q in _bank]
            break
    if allow_generic:
        queries += [(q, True) for q in _PHOTO_FALLBACK.get(
            item.get("category") or finder_category(item),
            ["city skyline", "skyline"])]
    _seen_q, _uniq = set(), []
    for _q, _rep in queries:
        if _q.lower() not in _seen_q:
            _seen_q.add(_q.lower()); _uniq.append((_q, _rep))
    queries = _uniq
    for query, representative in queries:
        api = ("https://commons.wikimedia.org/w/api.php?action=query"
               "&format=json&generator=search&gsrnamespace=6&gsrlimit=12"
               "&gsrsearch=" + urllib.parse.quote("filetype:bitmap " + query) +
               "&prop=imageinfo&iiprop=url%7Cextmetadata%7Cmime"
               "&iiurlwidth=850")
        pages = []
        for _attempt in range(2):  # Commons search is flaky; retry once
            try:
                req = urllib.request.Request(api, headers={
                    "User-Agent": "AmericaLifeDaily-ALDSTAFF/1.0 "
                                  "(https://americalifedaily.online/)"})
                if opener:
                    raw = opener(req)
                else:
                    with urllib.request.urlopen(req, timeout=12) as r:
                        raw = r.read(400000)
                pages = list((json.loads(raw).get("query", {})
                              .get("pages", {}).values()))
                if pages:
                    break
            except Exception:
                continue
        for page in pages:
            title = str(page.get("title") or "")
            low_title = title.lower()
            if any(k in low_title for k in (
                    "logo", "icon", "screenshot",
                    "coat of arms", "seal of", "diagram", "chart",
                    # 9.9.29: never a triptych/collage panel photo
                    "collage", "triptych", "montage", "composite",
                    "photo panel", "three panel")):
                continue
            info = (page.get("imageinfo") or [{}])[0]
            _meta0 = info.get("extmetadata") or {}
            _desc = _strip_html(
                (_meta0.get("ImageDescription") or {}).get("value") or "")
            _file_words = set(words(title + " " + _desc))
            if not representative and len(want & _file_words) < 1:
                continue  # not visibly about this story
            if representative and not (set(words(query)) & _file_words):
                continue  # 9.9.34 representative must match topic
            if info.get("mime") not in ("image/jpeg", "image/png"):
                continue
            meta = info.get("extmetadata") or {}
            licence = _clean_credit(
                (meta.get("LicenseShortName") or {}).get("value"))
            if not re.match(r"(?i)(public domain|cc0|cc by(-sa)?\b)",
                            licence):
                continue
            artist = _clean_credit((meta.get("Artist") or {}).get("value"))
            if not artist or any(k in artist.lower() for k in AGENCY_PHOTO):
                continue
            thumb = info.get("thumburl") or info.get("url") or ""
            # 9.9.9: Commons thumbs now come from thumb.wikimedia.org
            # (Beirut photo was rejected by the old upload-only check,
            # so the card published photo-less). Both are Wikimedia's
            # own file hosts; anything else stays rejected.
            if not thumb.startswith(("https://upload.wikimedia.org/",
                                     "https://thumb.wikimedia.org/")):
                continue
            try:
                req = urllib.request.Request(thumb, headers={
                    "User-Agent": "AmericaLifeDaily-ALDSTAFF/1.0 "
                                  "(https://americalifedaily.online/)"})
                if opener:
                    raw_img = opener(req)
                else:
                    with urllib.request.urlopen(req, timeout=15) as r:
                        raw_img = r.read(3000000)
            except Exception:
                continue
            photo = _shrink_photo(raw_img)
            if photo:
                credit = ((f"Representative photo: {artist} / "
                           f"Wikimedia Commons ({licence}).")
                          if representative else
                          (f"Photo: {artist} / Wikimedia Commons "
                           f"({licence})."))
                return photo, credit
    # 9.9.40: last fallback only - reusable ALD default photo.
    if allow_default:
        return _default_news_photo(opener=opener)
    return None, None

def find_news(feeds=None, opener=None, known=None, live=None, submit=None):
    """Find corroborated stories and submit them to the Waiting queue.
    Dry-run unless live; logs counts only, never titles or email."""
    live = (os.environ.get("ALD_ROBOT_FINDER_LIVE") == "1") if live is None else live
    all_items = []
    for name, url in (feeds or FINDER_FEEDS):
        # 9.9.6: finder checks each hourly run, feeds refresh every
        # 10 minutes - source sites are never hammered.
        cached = _FEED_CACHE.get(url)
        if opener is None and cached and time.monotonic() - cached[0] < 600:
            all_items += cached[1]
            continue
        items = parse_feed(fetch_feed(url, opener=opener), name)
        if opener is None:
            _FEED_CACHE[url] = (time.monotonic(), items)
        all_items += items
    if known is None:
        known = []
        try:
            known += rpc("ald_approved_light", {"p_limit": 20}) or []  # 9.9.20 small reply
        except Exception:
            pass
        known += _fetch_pending() if TOKEN else []
        if TOKEN:
            # Held/rejected stories already brought once must never be
            # uploaded again by the all-day finder (Version 45 SQL adds
            # status='hold' rows to this token-gated list).
            try:
                known += _learning_rows()
            except Exception:
                pass
    all_items = sorted(all_items, key=finder_priority, reverse=True)
    # 9.9.6 daily minimum (Tanvir): at least 2 ALD STAFF news a day.
    # Below the minimum one run may bring the missing ones at once;
    # at/above it the old gentle pace (1 per minute check) continues.
    staff_today = _staff_today_count(known)
    max_this_run = max(FINDER_MAX_PER_RUN, FINDER_DAILY_MIN - staff_today)
    submitted = skipped = 0
    skip_reasons = {}
    def _skip(reason):
        nonlocal skipped
        skipped += 1
        skip_reasons[reason] = skip_reasons.get(reason, 0) + 1
    seen_links = set()
    chosen = []  # core events already brought this run
    for item in all_items:
        if submitted >= max_this_run:
            break
        if item["link"] in seen_links:
            continue
        seen_links.add(item["link"])
        if corroborators(item, chosen):
            _skip("same_event_this_run")
            continue  # same core event already brought this run
        others = corroborators(item, all_items)
        if not others and staff_today + submitted < FINDER_DAILY_MIN:
            others = corroborators_relaxed(item, all_items)
        if not others:
            _skip("no_second_trusted_source")
            continue
        cand = compose_candidate(item, others)
        if not cand:
            _skip("compose_failed_own_words_or_length")
            continue
        if _is_duplicate(cand, known):
            _skip("duplicate_known")
            continue
        # Version 9.8: submit ONLY news the review will approve.
        # Sensitive/doubtful finder items are skipped here instead of
        # clogging Hold forever; the robot keeps looking for clear news.
        _editorial = editorial_hold_reason(cand["title"], cand["story"],
                                           cand["category"])
        if _editorial:
            _skip("sensitive_or_doubtful")
            continue
        _evidence = " ".join([item["title"], item.get("summary", "")] +
                             [o["title"] + " " + o.get("summary", "")
                              for o in others])
        _bw, _ew = set(words(cand["story"])), set(words(_evidence))
        _tw = set(words(cand["title"]))
        if len(_bw & _ew) < 5 or (_tw and len(_tw & _ew) / len(_tw) < 0.5):
            _skip("body_does_not_match_evidence")
            continue
        # 9.9.6: every finder post carries a credited free-license
        # photo. No safe photo = skip this story, keep looking.
        photo, credit = finder_photo(item, opener=opener)
        if not photo:
            _skip("no_credited_free_photo")
            continue
        cand["photo_data"] = photo
        cand["story"] = cand["story"].rstrip() + " " + credit
        if live:
            try:
                if submit:
                    submit(cand)
                elif TOKEN:
                    # 9.9.21 secret publish option: clear finder news
                    # publishes via token-validated backend RPC
                    # ald_robot_publish into the separate newspaper
                    # Supabase - NO GitHub push/Allow for daily writing.
                    # Token only from the GitHub Secret, never in
                    # code/chat. Until the one-time SQL is run, fall back
                    # to Waiting + same-minute token review (also no
                    # GitHub push).
                    try:
                        rpc("ald_robot_publish", {
                            "p_token": TOKEN, "p_title": cand["title"],
                            "p_category": cand["category"],
                            "p_story": cand["story"],
                            "p_source_url": cand["source_url"],
                            "p_photo_data": cand.get("photo_data")})
                    except Exception:
                        rpc("ald_submit_news", {
                            "p_title": cand["title"],
                            "p_category": cand["category"],
                            "p_story": cand["story"], "p_name": FINDER_NAME,
                            "p_email": FINDER_EMAIL,
                            "p_source_url": cand["source_url"],
                            "p_website": "",
                            "p_photo_data": cand.get("photo_data")})
                else:
                    rpc("ald_submit_news", {
                        "p_title": cand["title"],
                        "p_category": cand["category"],
                        "p_story": cand["story"], "p_name": FINDER_NAME,
                        "p_email": FINDER_EMAIL,
                        "p_source_url": cand["source_url"], "p_website": "",
                        "p_photo_data": cand.get("photo_data")})
            except Exception as exc:
                _skip("submit_failed_" + type(exc).__name__)
                print(f"{ROBOT_NAME}: finder submit failed "
                      f"({type(exc).__name__}) - will retry next run")
                continue
        submitted += 1
        known.append(cand)
        chosen.append(item)
    print(f"{ROBOT_NAME}: finder feeds_items={len(all_items)} "
          f"submitted_to_waiting={submitted} skipped={skipped} "
          f"staff_today={staff_today} daily_min={FINDER_DAILY_MIN} "
          f"skip_reasons={skip_reasons} live={live}")
    return submitted


def _learning_rows():
    """Learning rows; live function may take p_key instead of p_token."""
    for payload in ({"p_token": TOKEN}, {"p_key": TOKEN}):
        try:
            rows = rpc("ald_robot_learning_data", payload)
            if isinstance(rows, list):
                return rows
        except Exception:
            continue
    return []

def _fetch_learning():
    """Human-decision history for self-learning; empty if SQL not run yet."""
    try:
        rows = _learning_rows()
    except Exception:
        return train_learning([]), [], []
    profile = train_learning(rows)
    print(f"{ROBOT_NAME}: learning human_examples={profile['examples']} "
          f"trusted_hosts={len(profile['trusted_hosts'])} "
          f"risky_hosts={len(profile['risky_hosts'])} "
          f"spam_patterns={len(profile['spam_phrases'])} "
          f"dup_threshold={profile['dup_threshold']:.2f}")
    approved_learned = [r for r in rows if isinstance(r, dict)
                        and str(r.get("status") or "").lower() == "approved"]
    return profile, approved_learned, rows

def _fetch_pending():
    for name in ("ald_robot_pending_detail", "ald_token_pending_detail"):
        for _attempt in range(2):  # transient disconnects happen; retry once
            try:
                return rpc(name, {"p_token": TOKEN}) or []
            except Exception:
                continue
    print(f"{ROBOT_NAME}: BUG pending check failed, will retry next minute")
    return []

def _photo_only_problem(reason):
    """9.9.32: photo is the only blocker -> replace, never reject."""
    low = str(reason or "").lower()
    return any(k in low for k in (
        "photo licence/credit not stated", "hotlinked photo",
        "agency photo", "photo source/licence not proven",
        "photo may be ai/file/screenshot/watermarked",
        "photo credit contradicts", "private location data",
        "photo file", "photo is too", "ald staff news has no photo"))

def try_photo_rescue(sub):
    """Replace unsafe/uncredited photo with credited Wikimedia
    representative photo and approve. False -> caller Holds with a
    clear reason (never rejects for missing credit alone)."""
    if not LIVE or not TOKEN or not isinstance(sub, dict) or not sub.get("id"):
        return False
    # 9.9.33 LOCKED: photo rescue never bypasses sensitive/editorial
    # Hold (death/war/election/health). Photo fixed, human decides.
    if editorial_hold_reason(sub.get("title") or "", sub.get("story") or "",
                             sub.get("category") or ""):
        return False
    item = {"title": sub.get("title") or "",
            "summary": sub.get("story") or "",
            "category": sub.get("category") or ""}
    cache_key = tuple(sorted(set(words(item["title"])) &
        {"underwater","submarine","submersible","sea","ocean","ship",
         "economy","bank","weather","storm","health","hospital",
         "education","school","technology","computer","city","flag",
         "map"})) or tuple(sorted(set(words(item["title"])))[:4])
    photo, credit = _PHOTO_BANK_CACHE.get(cache_key, (None, None))
    if not photo:
        photo, credit = finder_photo(item, allow_generic=False)
        if photo:
            _PHOTO_BANK_CACHE[cache_key] = (photo, credit)  # same-topic reuse only
    if not photo:
        return False
    try:
        rpc("ald_robot_replace_photo_approve", {
            "p_token": TOKEN, "p_id": sub["id"],
            "p_photo_data": photo, "p_credit": credit})
        print(f"{ROBOT_NAME}: photo replaced with credited "
              "representative photo, approved")
        return True
    except Exception:
        print(f"{ROBOT_NAME}: BUG photo replace failed "
              "(run 9.9.32 SQL), item held not rejected")
        return False

def run_once(learning, learned_approved, held_ids, watches=True):
    """One minute of work: review new pending news FIRST (9.9.5: the
    site watches took minutes before any review, so 30 items stuck);
    watches run only when asked (first minute of a job)."""
    if watches:
        # 9.9.12 auto-repair: every watch + one safe re-check; real
        # code problems are reported, never silently ignored.
        _warnings, _actions = auto_repair_watches(learned_approved)
        for _action in _actions:
            print(f"{ROBOT_NAME}: AUTO-REPAIR {_action}")
        for warning in _warnings:
            print(f"{ROBOT_NAME}: AUTO-REPAIR {redact_secrets(warning)}")
    pending = _fetch_pending()
    fresh = [x for x in pending
             if not (isinstance(x, dict) and x.get("id") in held_ids)]
    if not fresh:
        print(f"{ROBOT_NAME}: pending={len(pending)} new=0")
        return
    approved = []
    for offset in range(0, 200, 20):  # 9.9.20 small pages, no truncation
        try:
            page = rpc("ald_approved_light_page",
                       {"p_limit": 20, "p_offset": offset}) or []
        except Exception:
            page = rpc("ald_approved_light", {"p_limit": 20}) or []
            approved += page
            break
        approved += page
        if len(page) < 20:
            break
    # Learned approved history adds photo fingerprints for duplicate checks.
    seen_ids = {str(a.get("id")) for a in approved if isinstance(a, dict)}
    seen = approved + [a for a in learned_approved
                       if str(a.get("id")) not in seen_ids]
    counts = {"approve": 0, "reject": 0, "hold": 0}
    batch = fresh[:MAX_PER_RUN]
    def _judge_one(sub):
        try:
            if not isinstance(sub, dict) or not sub.get("id"):
                raise ValueError("missing id")
            return judge(sub, seen, learning=learning)
        except Exception:
            return "hold", "Bug: robot could not read this submission"
    # 9.9.5: judge the batch in parallel (source fetch + corroboration
    # are network waits); decisions are still applied one by one below,
    # and a same-batch duplicate of an approved item is held.
    with ThreadPoolExecutor(max_workers=8) as pool:
        verdicts = list(pool.map(_judge_one, batch))
    _batch_approved_sources = set()
    for sub, (verdict, reason) in zip(batch, verdicts):
        if verdict == "approve" and isinstance(sub, dict):
            _src = norm_url(sub.get("source_url"))
            if _src and _src in _batch_approved_sources:
                verdict, reason = "hold", "Possible duplicate (same core event) - needs human check"
            elif _src:
                _batch_approved_sources.add(_src)
        if verdict == "hold" and _photo_only_problem(reason) \
                and try_photo_rescue(sub):
            verdict, reason = "approve", "Photo replaced with credited representative photo"
            counts[verdict] += 1
            print(f"{ROBOT_NAME}: approve (photo replaced, credited)")
            seen.append(sub)
            continue
        counts[verdict] += 1
        print(f"{ROBOT_NAME}: {verdict} ({redact_secrets(reason)})")  # no title/name/email/secret ever
        if isinstance(sub, dict):
            seen.append(sub)
            if verdict == "hold" and sub.get("id"):
                held_ids.add(sub["id"])  # do not re-judge in same hourly job
        if LIVE and verdict == "hold" and isinstance(sub, dict) and sub.get("id"):
            try:
                # Hold goes to the Admin Hold folder with its reason,
                # out of Waiting (Version 43).
                rpc("ald_robot_hold", {"p_token": TOKEN, "p_id": sub["id"],
                                       "p_note": redact_secrets(reason)})
            except Exception:
                print(f"{ROBOT_NAME}: BUG hold record failed, item left pending")
        if LIVE and verdict in ("approve", "reject"):
            try:
                # ald_robot_decide records decided_by='ALD STAFF' in Admin
                # (Review by ALD STAFF), separate from Muse review.
                rpc("ald_robot_decide", {"p_token": TOKEN, "p_id": sub["id"],
                                         "p_approve": verdict == "approve",
                                         "p_note": None if verdict == "approve"
                                                   else f"Review by {ROBOT_NAME}: {redact_secrets(reason)}"})
            except Exception:
                print(f"{ROBOT_NAME}: BUG decide failed, item left pending")
    print(f"{ROBOT_NAME}: done approve={counts['approve']} reject={counts['reject']} "
          f"hold={counts['hold']} live={LIVE}")

def recheck_held(known_rows, learning=None, approved=None,
                 corroboration="__FETCH__"):
    """Version 75/76: recheck link-problem Hold news (source blocked,
    unreadable, or not on the trusted list). Version 76 (Tanvir): true
    news confirmed by other trusted sources is approved out of Hold -
    a link problem alone must not hold it. Sensitive news and anything
    unconfirmed stays held for a human, reason updated."""
    done=0
    # 9.9.32: rescue recent Rejected news rejected only for photo
    # credit (Modi economy case) - verify again, replace photo,
    # approve. Sensitive/duplicate/other rejects stay rejected.
    _rescued=0
    for sub in (known_rows or []):
        if _rescued>=5 or not isinstance(sub,dict):
            continue
        if str(sub.get("status") or "").lower()!="rejected" \
                or not sub.get("id"):
            continue
        if "photo licence/credit" not in str(
                sub.get("reject_note") or "").lower():
            continue
        item=dict(sub); item.setdefault("category","world")
        _others=[r for r in (known_rows or []) if isinstance(r,dict)
                 and r.get("id")!=sub.get("id")
                 and str(r.get("status") or "").lower()=="approved"]
        try:
            verdict,new_reason=judge(item,(approved or [])+_others,
                                     learning=learning,
                                     corroboration=corroboration)
        except Exception:
            continue
        if verdict=="approve" or (verdict=="hold"
                                  and _photo_only_problem(new_reason)):
            if try_photo_rescue(sub):
                _rescued+=1; done+=1
    for sub in (known_rows or []):
        if done>=30 or not isinstance(sub,dict):
            continue
        if str(sub.get("status") or "").lower()!="hold" or not sub.get("id"):
            continue
        # 9.9.24 (Tanvir): recheck ALL Hold news regularly, not only
        # link problems - photo-credit, duplicate and source holds
        # must not pile up. Sensitive/doubtful stays Hold for Tanvir;
        # clear good approves; clear duplicate rejects with reason;
        # never guess-approve.
        item=dict(sub); item.setdefault("category","world")
        _others=[r for r in (known_rows or []) if isinstance(r,dict)
                 and r.get("id")!=sub.get("id")
                 and str(r.get("status") or "").lower()=="approved"]
        # 9.9.56: keep the EARLIEST Hold copy; only a later duplicate
        # of an earlier Hold item rejects (never reject the first copy
        # because a later copy exists).
        _dup_hold=any(norm_url(sub.get("source_url")) and
                      norm_url(sub.get("source_url"))==norm_url(r.get("source_url"))
                      and str(r.get("status") or "").lower()=="hold"
                      and str(r.get("created_at") or "")<str(sub.get("created_at") or "")
                      for r in (known_rows or []) if isinstance(r,dict)
                      and r.get("id")!=sub.get("id"))
        try:
            verdict,new_reason=judge(item, (approved or [])+_others, learning=learning, corroboration=corroboration)
        except Exception:
            verdict,new_reason="hold","Bug: robot could not recheck this submission"
        if _dup_hold and verdict!="approve":
            verdict,new_reason="reject","Duplicate: same source/core news already in Hold; no new information."
        if verdict=="hold" and _photo_only_problem(new_reason):
            # 9.9.32 LOCKED: missing credit never rejects. Replace
            # with credited representative photo and approve clear
            # news; if replace fails, Hold with clear reason.
            if try_photo_rescue(sub):
                done+=1
                continue
            new_reason=("Photo credit missing/unsafe - robot will "
                        "replace it with a credited representative "
                        "photo; held, not rejected.")
        if verdict=="reject" and "uplicate" not in new_reason:
            # Only clear duplicates/photo-licence auto-reject from
            # Hold; sensitive/other rejects stay for a human.
            verdict="hold"
            new_reason=("Rechecked: " + new_reason +
                        " - held news needs a human decision")
        print(f"{ROBOT_NAME}: hold recheck {verdict} ({redact_secrets(new_reason)})")
        done+=1
        if LIVE:
            try:
                if verdict=="approve":
                    rpc("ald_robot_decide",{"p_token":TOKEN,"p_id":sub["id"],
                                            "p_approve":True,"p_note":None})
                elif verdict=="reject":
                    rpc("ald_robot_decide",{"p_token":TOKEN,"p_id":sub["id"],
                                            "p_approve":False,
                                            "p_note":redact_secrets(new_reason)})
                else:
                    rpc("ald_robot_hold",{"p_token":TOKEN,"p_id":sub["id"],
                                          "p_note":redact_secrets(new_reason)})
            except Exception:
                print(f"{ROBOT_NAME}: BUG hold recheck update failed (run Version 75 SQL)")
    if done:
        print(f"{ROBOT_NAME}: hold rechecked={done}")
    return done

def main():
    # 9.9.72 LOCKED hourly gate (Tanvir: minute check OFF, save
    # bandwidth): a scheduled start outside the top-of-hour window
    # exits before ANY network call. Manual dispatch / FORCE runs.
    if os.environ.get("ALD_ROBOT_FORCE") != "1" and \
            os.environ.get("ALD_ROBOT_EVENT", "schedule") == "schedule":
        _min = datetime.now(timezone.utc).minute
        if _min >= 10:
            print(f"{ROBOT_NAME}: hourly check - extra start at "
                  f"minute {_min} skipped, bandwidth saved")
            return 0
    # Site watch works even before the review secret is set.
    if not TOKEN:
        _warnings, _actions = safe_self_fix(check_site_speed)
        for _action in _actions:
            print(f"{ROBOT_NAME}: SELF-FIX {_action}")
        for warning in _warnings:
            print(f"{ROBOT_NAME}: SITE WATCH {redact_secrets(warning)}")
        print(f"{ROBOT_NAME}: no ALD_REVIEW_TOKEN secret set; review not done")
        return 0
    # 9.9.7: hourly safe-share check on the hourly job (server log
    # also dedupes to one check/share per hour).
    try:
        hourly_safe_share()
    except Exception:
        print(f"{ROBOT_NAME}: SHARE check failed, retry next job")
    learning, learned_approved, known_rows = _fetch_learning()
    for warning in check_storage():
        print(f"{ROBOT_NAME}: STORAGE WATCH {redact_secrets(warning)}")
    held_ids = set()
    hold_rechecked=[False]
    watches_done=[False]
    session_known=list(known_rows or [])
    try:  # 9.9.69: approved too, so daily-minimum count is true
        session_known += rpc("ald_approved_light", {"p_limit": 50}) or []
    except Exception:
        pass
    # 9.9.72 LOCKED: NO loop. One hourly pass only, even if an old
    # workflow env still asks for loop minutes - code enforces
    # hourly so bandwidth can never return to every-minute checks.
    loop_minutes = 0
    interval = 3600
    deadline = time.monotonic() + max(0, loop_minutes) * 60
    def robot_enabled():
        # Admin one-click stop/start (46.2): checked each hourly run.
        # Before the power SQL is run the RPC is missing -> robot stays
        # on (previous behaviour); once installed, OFF stops everything.
        try:
            d = rpc("ald_robot_power_check", {"p_token": TOKEN}) or {}
            return d.get("enabled") is not False
        except Exception:
            return True
    def minute():
        if not robot_enabled():
            print(f"{ROBOT_NAME}: OFF - stopped by Admin, no finder/review")
            return
        # 9.9.72 (Tanvir): Staff checks HOURLY whether news/
        # submission arrived - Mohammad/Tanvir never check manually.
        # Order each hourly pass: (1) review waiting submissions,
        # (2) finder brings new corroborated news as ALD STAFF
        # (daily minimum 2, credited photo), (3) review again in
        # the same pass so clear finder news publishes at once.
        # Auto-repair: review FIRST, each stage isolated - one
        # dropped connection/stage failure never kills the pass;
        # it retries next hour.
        try:
            run_once(learning, learned_approved, held_ids, watches=False)
        except Exception:
            print(f"{ROBOT_NAME}: BUG review failed, retry next hour")
        if not watches_done[0]:
            watches_done[0]=True
            try:
                _warnings, _actions = auto_repair_watches(learned_approved)
                for _action in _actions:
                    print(f"{ROBOT_NAME}: AUTO-REPAIR {_action}")
                for warning in _warnings:
                    print(f"{ROBOT_NAME}: AUTO-REPAIR {redact_secrets(warning)}")
            except Exception:
                print(f"{ROBOT_NAME}: BUG watch failed, retry next job")
        if not hold_rechecked[0]:
            hold_rechecked[0]=True
            try:
                recheck_held(known_rows, learning, learned_approved)
            except Exception:
                print(f"{ROBOT_NAME}: BUG hold recheck failed, retry next job")
        submitted = 0
        if os.environ.get("ALD_ROBOT_FINDER") != "0" or \
                os.environ.get("ALD_ROBOT_FINDER_LIVE") == "1":
            try:
                for _row in _fetch_pending():
                    if isinstance(_row, dict) and _row not in session_known:
                        session_known.append(_row)
                submitted = find_news(known=session_known) or 0
            except Exception:
                print(f"{ROBOT_NAME}: BUG finder check failed, retry next hour")
        if submitted:
            try:
                run_once(learning, learned_approved, held_ids, watches=False)
            except Exception:
                print(f"{ROBOT_NAME}: BUG review failed, retry next hour")
    while True:
        started = time.monotonic()
        minute()
        if time.monotonic() >= deadline:
            break
        wait = interval - (time.monotonic() - started)
        if wait > 0:
            time.sleep(min(wait, max(0.0, deadline - time.monotonic())))
        if time.monotonic() >= deadline:
            # Deadline reached: stop until the next hourly job.
            minute()
            break
    return 0

if __name__ == "__main__":
    sys.exit(main())
