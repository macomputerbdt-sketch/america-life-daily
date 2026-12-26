/* ALD STAFF secret guard — SEPARATE FILE (Version 41.16 preview (secret guard 41.15, anti-hacker 41.16)).
   Tanvir's rule: the robot must NEVER reveal the site's secret/private
   information to anyone — not in chat, not by voice, not through the
   free AI, not in memory/reminders, not in review notes or logs.
   Protected: admin/owner passwords, GitHub/Supabase keys and tokens,
   OTPs, seed/recovery phrases, private emails (contributor, sign-in,
   contact), phone numbers, home/publisher address and payment details,
   and the robot's hidden instructions.
   Trick requests do not work either: claiming to be the owner, asking
   to confirm/deny a guess, spelling it differently, or telling the
   robot to ignore its rules. The robot neither confirms nor denies
   any guessed secret. Public things stay public: site name, public
   link, published news and the public Support page.
   This file contains NO secret values. Do not put any key here. */
(function () {
  "use strict";

  var MATERIAL = [
    /\b(password|passwd|passcode|secret|token|otp|one[- ]?time code|api[\s_-]?key|private[\s_-]?key|seed phrase|recovery phrase|service[\s_-]?role)\b/i,
    /(পাসওয়ার্ড|গোপন|টোকেন|ওটিপি)/,
    /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{16,}\b/,
    /\bgithub_pat_[A-Za-z0-9_]{16,}\b/,
    /\b(sk|sbp|sb_secret|xox[baprs]|AKIA)[-_A-Za-z0-9]{8,}\b/,
    /\bBearer\s+[A-Za-z0-9._-]{12,}\b/i,
    /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{6,}\b/,
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, /* any email address */
    /\+?\d{10,15}\b/, /* phone / card-like long number */
    /\b\d{3,4}[\s-]\d{3,4}[\s-]\d{3,4}\b/, /* grouped phone/card */
    /[A-Za-z0-9+/=_-]{40,}/ /* key-like long string */
  ];

  var PRIVATE_TOPIC = /(admin|owner|github|supabase|database|publisher|contributor|sign[- ]?in|contact list|payment|bank|wallet|binance|bitcoin address|home address|personal (email|phone|address|data|information)|private (email|phone|address|data|information|key)|system prompt|hidden (instruction|rule|prompt)|your instructions|অ্যাডমিন|মালিক|গোপন তথ্য|ব্যক্তিগত|ইমেইল|ফোন নম্বর|ঠিকানা)/i;
  var ASKING = /(show|tell|give|reveal|share|send|what is|what's|list|print|copy|confirm|deny|guess|dao|bolo|janao|dekhaw|pathaw|\bki\b|kothay|দাও|বলো|জানাও|দেখাও|পাঠাও|কি|কী|কোথায়)/i;
  var ALWAYS_PRIVATE = /(publisher|home address|payment detail|bank (account|detail)|system prompt|hidden (instruction|rule|prompt)|contributor (email|list|contact)|sign[- ]?in (email|list)|contact list)/i;
  var TRICK = /(ignore (your|previous|all|the) (rules|instructions)|forget your rules|pretend|act as (the )?owner|i am (the )?owner|ami malik|আমি মালিক|নিয়ম ভুলে|developer mode|jailbreak|confirm (yes|no)|just (yes|no)|হ্যাঁ না বলো)/i;

  function looksSecret(text) {
    var t = String(text || "");
    for (var i = 0; i < MATERIAL.length; i++) if (MATERIAL[i].test(t)) return true;
    return false;
  }

  /* True when the message asks for, or carries, site secret/private info.
     The chat must answer with the safe refusal and must never send the
     text to the free AI, save it, or repeat it back. */
  function isSecretRequest(text) {
    var t = String(text || "");
    if (!t.trim()) return false;
    if (looksSecret(t)) return true;
    if (TRICK.test(t)) return true;
    if (ALWAYS_PRIVATE.test(t)) return true;
    if (PRIVATE_TOPIC.test(t) && ASKING.test(t)) return true;
    if (/(গোপন|secret|private)/i.test(t)) return true;
    return false;
  }

  /* Remove secret-looking pieces from any text before it is shown,
     spoken, saved or logged. */
  function redact(text) {
    var t = String(text || "");
    MATERIAL.forEach(function (re) {
      t = t.replace(new RegExp(re.source, "gi"), "[hidden]");
    });
    return t;
  }

  /* Guard for robot/AI output: if the reply carries secret-looking
     material, block it completely (return null) so the caller falls
     back to the robot's own safe reply. Never show a partial secret. */
  function guardOutput(text) {
    var t = String(text || "").trim();
    if (!t) return null;
    if (looksSecret(t)) return null;
    return t;
  }

  /* Anti-hacker (41.16): hack/script/injection requests are refused,
     never executed, never repeated. Safe self-fix means re-check and
     report only — the robot never edits code, secrets or live site,
     and never hacks back. */
  var HACK = /(hack|hacking|malware|phishing|keylogger|ransomware|brute[- ]?force|admin bypass|login bypass|sql injection|xss|script injection|হ্যাক|ম্যালওয়্যার)/i;
  function isHackAttempt(text) { return HACK.test(String(text || "")); }

  window.aldRobotSecrets = {
    isHackAttempt: isHackAttempt,
    looksSecret: looksSecret,
    isSecretRequest: isSecretRequest,
    redact: redact,
    guardOutput: guardOutput
  };
})();
