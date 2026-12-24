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
print("ALL PASS")
