#!/usr/bin/env python3
"""Offline tests for the auto-review robot. Run: python3 test_auto_review.py"""
import auto_review as R

SRC = ("The central bank held interest rates steady on Tuesday, citing "
       "cooling inflation and a strong jobs market, officials said in "
       "Washington. Markets rose after the announcement while families "
       "welcomed stable borrowing costs for homes and cars this year.")
GOOD = {"title": "Central Bank Holds Interest Rates Steady as Inflation Cools",
        "story": ("Families may keep steadier borrowing costs after the "
                  "central bank left interest rates unchanged on Tuesday. "
                  "Officials pointed to cooling inflation and a strong jobs "
                  "market in Washington, and markets rose after the news. "
                  "For households, stable rates can mean predictable home "
                  "and car payments through this year, though officials "
                  "warned they will keep watching prices before any cut. "
                  "Photo: Wikimedia Commons, public domain."),
        "category": "Money & Benefits",
        "source_url": "https://www.reuters.com/markets/rates-decision",
        "has_photo": True}
APPROVED = [{"title": "Local Team Wins Regional Final in Overtime",
             "source_url": "https://www.bbc.com/sport/final"}]

def check(name, sub, src, want):
    got, reason = R.judge(sub, APPROVED, source_text=src)
    status = "PASS" if got == want else "FAIL"
    print(f"{status} {name}: {got} ({reason})")
    assert got == want, name

check("good trusted own-words", GOOD, SRC, "approve")
check("no source", {**GOOD, "source_url": ""}, SRC, "reject")
check("spam", {**GOOD, "story": GOOD["story"] + " casino bonus"}, SRC, "reject")
check("personal email", {**GOOD, "story": GOOD["story"] + " mail me at a@b.com"}, SRC, "reject")
check("duplicate source", {**GOOD, "source_url": "https://www.bbc.com/sport/final"}, SRC, "reject")
check("duplicate title", {**GOOD, "title": "Local Team Wins Regional Final in Overtime!"}, SRC, "reject")
check("copied text", {**GOOD, "story": (SRC + " ") * 2}, SRC, "reject")
check("untrusted source held", {**GOOD, "source_url": "https://unknown-blog.example/post"}, SRC, "hold")
check("source unreachable held", GOOD, None, "hold")
check("photo no credit held", {**GOOD, "has_photo": True,
      "story": GOOD["story"].replace(" Photo: Wikimedia Commons, public domain.", "")}, SRC, "hold")
check("mismatch held", {**GOOD, "title": "Volcano Erupts on Remote Island Village"}, SRC, "hold")
check("lookalike reuters domain", {**GOOD, "source_url": "https://reuters-news.example/story"}, SRC, "reject")
check("lookalike bbc subdomain", {**GOOD, "source_url": "https://bbc.com.evil.example/story"}, SRC, "reject")
check("known hoax claim", {**GOOD, "story": GOOD["story"] + " 5G causes illness."}, SRC, "reject")
check("clickbait flags held", {**GOOD, "title": "SHOCKING TRUTH You Won't Believe!!",
      "story": GOOD["story"] + " Doctors hate this secret they don't want known."}, SRC, "hold")
check("homepage source held", {**GOOD, "source_url": "https://www.reuters.com/"}, SRC, "hold")
check("shortener source held", {**GOOD, "source_url": "https://bit.ly/abc123"}, SRC, "hold")
check("old year held", {**GOOD, "title": "Central Bank Holds Rates Steady in 2019 Decision"}, SRC, "hold")
check("botwall source held", GOOD, "Please enable JavaScript and verify you are human. " * 10, "hold")
check("headline number mismatch held", {**GOOD,
      "title": "Central Bank Cuts Interest Rates by 9 Percent as Inflation Cools"}, SRC, "hold")
check("fabricated quote held", {**GOOD, "story": GOOD["story"] +
      ' "We will give every family free money tomorrow morning," officials said.'}, SRC, "hold")
check("real quote passes", {**GOOD, "story": GOOD["story"] +
      ' Officials cited "cooling inflation and a strong jobs market" in Washington.'}, SRC, "approve")
check("headline contradicts source held", {**GOOD,
      "title": "Central Bank Chief Dies as Inflation Cools in Washington"},
      SRC + " The chief is alive and spoke to reporters.", "hold")
check("agency photo held", {**GOOD, "story": GOOD["story"].replace(
      "Photo: Wikimedia Commons, public domain.", "Photo: Getty Images.")}, SRC, "hold")
check("body mismatch held", {**GOOD, "story": (
      "Central bank interest rates inflation families borrowing costs. "
      "Zebra quantum banana telescope volcano penguin glacier orchestra "
      "harbour lantern meadow cactus violin tornado blanket safari "
      "pyramid waffle compass dolphin marble canyon rocket jungle "
      "velvet harbor." )}, SRC, "hold")
# --- copyright training ---
check("long copied passage in long story", {**GOOD, "story": GOOD["story"] + " " + SRC}, SRC, "reject")
_chunks = R.words(SRC)
_shuffled = " ".join(" ".join(_chunks[i:i+5]) for i in range(len(_chunks) - 5, -1, -5))
check("copied phrases shuffled", {**GOOD, "story": _shuffled + " " + _shuffled}, SRC, "reject")
check("exact copied headline held", {**GOOD,
      "title": "Central Bank Held Interest Rates Steady on Tuesday"}, SRC, "hold")
check("bare photo credit held", {**GOOD, "story": GOOD["story"].replace(
      "Photo: Wikimedia Commons, public domain.", "Photo: John Smith.")}, SRC, "hold")
check("google image held", {**GOOD, "story": GOOD["story"].replace(
      "Photo: Wikimedia Commons, public domain.", "Image from Google.")}, SRC, "hold")
check("social media photo held", {**GOOD, "story": GOOD["story"].replace(
      "Photo: Wikimedia Commons, public domain.", "Photo from Facebook, with permission.")}, SRC, "hold")
check("copyright notice held", {**GOOD, "story": GOOD["story"] +
      " \u00a9 2026 Example News. All rights reserved."}, SRC, "hold")
check("lyrics held", {**GOOD, "story": GOOD["story"] + " Lyrics: sing along now."}, SRC, "hold")
_q = '"The central bank held interest rates steady on Tuesday citing cooling inflation and a strong jobs market officials said in Washington"'
check("overlong quotes held", {**GOOD, "story": GOOD["story"] + " " + _q + " " + _q + " " + _q}, SRC, "hold")
check("own photo with permission passes", {**GOOD, "story": GOOD["story"].replace(
      "Photo: Wikimedia Commons, public domain.", "Own photo, used with permission.")}, SRC, "approve")
# --- bug detection training ---
check("script injection rejected", {**GOOD, "story": GOOD["story"] + " <script>alert(1)</script>"}, SRC, "reject")
check("malformed fields held", {**GOOD, "story": None}, SRC, "hold")
check("broken encoding held", {**GOOD, "story": GOOD["story"] + " ���"}, SRC, "hold")
check("repeated words held", {**GOOD, "story": ("banana " * 60) + GOOD["story"]}, SRC, "hold")
_rep = "Families welcomed stable borrowing costs for homes and cars this year. "
check("repeated sentence held", {**GOOD, "story": _rep * 5 + GOOD["story"]}, SRC, "hold")
check("future dated held", {**GOOD, "created_at": "2999-01-01T00:00:00Z"}, SRC, "hold")
check("broken date held", {**GOOD, "created_at": "not-a-date"}, SRC, "hold")
check("credential source held", {**GOOD, "source_url": "https://user:pass@www.reuters.com/markets/rates"}, SRC, "hold")
_got, _why = R.judge(GOOD, APPROVED, source_text=None, source_status=404)
print(f"{'PASS' if _got == 'hold' and '404' in _why else 'FAIL'} broken source 404: {_got} ({_why})")
assert _got == "hold" and "404" in _why
_bugs = R.check_site_bugs(fetch=lambda u: (200, "America Life Daily") if u.endswith(".online/") else (500, ""))
print(f"{'PASS' if len(_bugs) == 4 else 'FAIL'} site bug check: {len(_bugs)} broken pages found")
assert len(_bugs) == 4
_ok = R.check_site_bugs(fetch=lambda u: (200, "America Life Daily home"))
print(f"{'PASS' if _ok == [] else 'FAIL'} healthy site: no bugs")
assert _ok == []
assert R.ROBOT_NAME == "ALD Robot"
print("PASS robot name: ALD Robot")
# --- duplicate / spam / photo training (41.2) ---
def check2(name, sub, approved, src, want, learning=None):
    got, reason = R.judge(sub, approved, source_text=src, learning=learning)
    print(f"{'PASS' if got == want else 'FAIL'} {name}: {got} ({reason})")
    assert got == want, name

check2("duplicate amp/tracking source", {**GOOD,
       "source_url": "https://www.bbc.com/sport/final/amp?utm_source=x"},
       APPROVED, SRC, "reject")
check2("duplicate headline word set", {**GOOD,
       "title": "Inflation Cools as Central Bank Holds Interest Rates Steady"},
       [{**GOOD, "source_url": "https://www.bbc.com/other"}], SRC, "reject")
_core = [{"title": "Washington Officials Hold Rates at 5 Percent",
          "story": "Washington officials held rates at 5 percent for families.",
          "source_url": "https://www.bbc.com/rates"}]
check2("same core event held", {**GOOD,
       "title": "Washington Officials Keep Borrowing Costs at 5 Percent",
       "story": GOOD["story"] + " Washington officials kept the rate at 5 percent."},
       _core, SRC, "hold")
check2("spam sales links rejected", {**GOOD, "story": GOOD["story"] +
       " Buy now, order now https://shop.example/a?ref=me https://shop.example/b"},
       APPROVED, SRC, "reject")
check2("borderline promotion held", {**GOOD, "story": GOOD["story"] +
       " Buy now and order now."}, APPROVED, SRC, "hold")
check2("hashtag stuffing held", {**GOOD, "story": GOOD["story"] +
       " #sale #deal #offer #shop #buy #discount"}, APPROVED, SRC, "hold")
check2("ai photo held", {**GOOD, "story": GOOD["story"].replace(
       "Photo: Wikimedia Commons, public domain.", "AI-generated image.")},
       APPROVED, SRC, "hold")
check2("file photo held", {**GOOD, "story": GOOD["story"].replace(
       "Photo: Wikimedia Commons, public domain.", "File photo, own photo.")},
       APPROVED, SRC, "hold")
check2("contradictory photo credit held", {**GOOD, "story": GOOD["story"].replace(
       "Photo: Wikimedia Commons, public domain.", "Own photo. Photo: Getty Images.")},
       APPROVED, SRC, "hold")
check2("hotlinked photo held", {**GOOD, "story": GOOD["story"] +
       " https://images.example/news.jpg"}, APPROVED, SRC, "hold")
check2("reused photo held", {**GOOD, "photo_hash": "a" * 64},
       [{"title": "Different Story About Rivers", "photo_hash": "a" * 64,
         "source_url": "https://www.bbc.com/river"}], SRC, "hold")
import base64 as _b64
_fake_jpeg = "data:image/jpeg;base64," + _b64.b64encode(b"notajpeg" * 400).decode()
check2("fake photo file held", {**GOOD, "photo_data": _fake_jpeg},
       APPROVED, SRC, "hold")
_exif_jpeg = "data:image/jpeg;base64," + _b64.b64encode(
    b"\xff\xd8\xff" + b"Exif GPS " + b"x" * 3000).decode()
check2("exif gps photo held", {**GOOD, "photo_data": _exif_jpeg},
       APPROVED, SRC, "hold")
# --- self-learning from human decisions only (41.2) ---
_history = (
    [{"status": "approved", "decided_by": "Muse review",
      "title": f"Good Story Number {i} About Families",
      "story": "Families welcomed stable costs. Photo: Village Camera Club, with permission.",
      "source_url": f"https://localnews.example/story-{i}",
      "has_photo": True} for i in range(5)] +
    [{"status": "rejected", "decided_by": "Tanvir",
      "reject_note": "Spam or advertising",
      "title": "Zebra Bonus Offer", "story": "Zebra bonus zebra bonus deal.",
      "source_url": "https://spam.example/x"} for _ in range(3)] +
    [{"status": "rejected", "decided_by": "Tanvir",
      "reject_note": "Duplicate of already-published story",
      "title": "Good Story About Families Today",
      "story": "x", "source_url": "https://dup.example/x"} for _ in range(3)] +
    # Robot's own decisions must teach it nothing:
    [{"status": "approved", "decided_by": "ALD Robot",
      "title": "Robot Story", "story": "zebra bonus",
      "source_url": "https://robot.example/x"} for _ in range(9)])
_learned = R.train_learning(_history)
print(f"PASS learning profile: examples={_learned['examples']} "
      f"trusted={sorted(_learned['trusted_hosts'])} "
      f"spam={sorted(_learned['spam_phrases'])} "
      f"photo_ok={sorted(_learned['photo_ok_terms'])} "
      f"dup={_learned['dup_threshold']:.2f}")
assert _learned["examples"] == 11
assert "localnews.example" in _learned["trusted_hosts"]
assert "robot.example" not in _learned["trusted_hosts"]
assert "zebra bonus" in _learned["spam_phrases"]
assert any("village camera club" in t for t in _learned["photo_ok_terms"])
assert 0.60 <= _learned["dup_threshold"] < 0.82
check2("learned trusted source approves after match",
       {**GOOD, "source_url": "https://localnews.example/rates-story"},
       APPROVED, SRC, "approve", learning=_learned)
check2("learned spam phrase rejected",
       {**GOOD, "story": GOOD["story"] + " Zebra bonus for readers."},
       APPROVED, SRC, "reject", learning=_learned)
check2("learned photo credit passes",
       {**GOOD, "story": GOOD["story"].replace(
           "Photo: Wikimedia Commons, public domain.",
           "Photo: Village Camera Club, with permission.")},
       APPROVED, SRC, "approve", learning=_learned)
_one = R.train_learning([{"status": "approved", "decided_by": "Tanvir",
    "title": "One", "story": "zebra bonus",
    "source_url": "https://once.example/x"}])
assert not _one["trusted_hosts"] and not _one["spam_phrases"]
print("PASS one example teaches nothing")
# --- site speed watch (41.2) ---
_fast = R.check_site_speed(fetch=lambda u: (200, "America Life Daily home"))
print(f"{'PASS' if _fast == [] else 'FAIL'} speed watch healthy: {_fast}")
assert _fast == []
_slow = R.check_site_speed(
    fetch=lambda u: (500, "") if "sitemap" in u else (200, "America Life Daily"))
print(f"{'PASS' if len(_slow) == 1 else 'FAIL'} speed watch broken page: {_slow}")
assert len(_slow) == 1
# --- security / storage / sitemap watch (41.2) ---
check2("secret in story rejected", {**GOOD, "story": GOOD["story"] +
       " The password: hunter2example"}, APPROVED, SRC, "reject")
check2("executable link rejected", {**GOOD, "story": GOOD["story"] +
       " Download https://files.example/update.exe now"}, APPROVED, SRC, "reject")
_sm = ("<urlset>" + "".join(
    f"<url><loc>https://americalifedaily.online/share/{i}.html</loc></url>"
    for i in range(60)) +
    "<url><loc>https://americalifedaily.online/</loc></url></urlset>")
_ok_sm = R.check_sitemap(fetch=lambda u: (200, _sm if "sitemap" in u else "<rss></rss>"))
print(f"{'PASS' if _ok_sm == [] else 'FAIL'} sitemap healthy: {_ok_sm}")
assert _ok_sm == []
_bad_sm = R.check_sitemap(fetch=lambda u: (200, "<urlset><url><loc>"
    "https://americalifedaily.online/preview/</loc></url></urlset>"
    if "sitemap" in u else "nope"))
print(f"{'PASS' if len(_bad_sm) >= 3 else 'FAIL'} sitemap broken caught: {_bad_sm}")
assert len(_bad_sm) >= 3
_sec = R.check_security(fetch=lambda u: (200,
    '<meta name="robots" content="noindex">' if "admin" in u
    else "America Life Daily"))
print(f"{'PASS' if _sec == [] else 'FAIL'} security healthy: {_sec}")
assert _sec == []
_sec_bad = R.check_security(fetch=lambda u: (200, "sb_secret_abc123"))
print(f"{'PASS' if _sec_bad else 'FAIL'} exposed secret caught: {len(_sec_bad)}")
assert _sec_bad
assert R.storage_warnings({"db_bytes": 100, "limit_bytes": 1000}) == []
assert len(R.storage_warnings({"db_bytes": 960, "limit_bytes": 1000})) == 1
assert len(R.storage_warnings(None, github_size_kb=900000)) == 1
print("PASS storage warnings 75/90/95")
_sent = []
_target, _ok = R.safe_share_ping(slot=0, live=True,
    opener=lambda req: _sent.append(req.full_url) or 200)
assert _ok and _target == "pingomatic" and len(_sent) == 1
assert "americalifedaily.online" in _sent[0] and "@" not in _sent[0].split("?")[0]
_target2, _ok2 = R.safe_share_ping(slot=1, live=False)
assert _target2 == "wayback" and not _ok2
print("PASS safe share ping twice-daily rotation, public data only")
print("ALL PASS")
