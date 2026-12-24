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
print("ALL PASS")
