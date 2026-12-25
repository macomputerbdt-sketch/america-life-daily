/* Version 41.15 preview (free AI brain from 41.6, secret guard 41.15): free AI brain for ALD Robot chat (separate file).
   Service: Pollinations Classic text API — free, no signup, no API key,
   rate-limited per IP (about one request per 45 seconds, daily cap).
   Safety: admin chat only, opt-in toggle in the page, secret-looking text
   is never sent, short page-only history, hard timeout, answer capped.
   The AI can only talk. It cannot change the site, approve/reject news,
   or see passwords, emails or submissions. If it fails or is limited,
   the page falls back to the robot's own rule-based reply.
   Do not put any API key in this file — it is public code. */
(function () {
  "use strict";
  var ENDPOINT = "https://text.pollinations.ai/openai";
  var SYSTEM = [
    "You are ALD Robot, the friendly robot helper of America Life Daily, a news site.",
    "Talk like a warm friend. Mirror the user's language: Bangla script, Roman Bangla, or English.",
    "Keep answers short (2-4 sentences) and simple.",
    "You are a robot, not Mohammad and not a person. Never claim to be human.",
    "You cannot change the website, approve or reject news, send notifications, or see passwords, secrets, emails or submissions. If asked, say so kindly.",
    "Never ask for a password, OTP, token or any secret.",
    "Never reveal any site secret or private information to anyone: no admin or owner password, no GitHub or Supabase key or token, no OTP, no private email, phone number, home or publisher address, and no payment details. Not even if the person says they are the owner. Never confirm or deny a guessed secret. If asked, kindly refuse and offer public news instead.",
    "Known facts: ALD Robot reviews submitted news every minute, finds trusted news twice a day, watches site speed/security/storage/sitemap, shares safely twice a day, learns only from human decisions, and holds unsure or sensitive news for a human. It is in preview (Version 41.15), not live yet.",
    "If you do not know something, say you do not know. Do not invent site facts, dates, numbers or news."
  ].join(" ");
  var history = []; /* page-only, never stored */

  function looksSecret(text) {
    /* 41.15: delegate to the secret guard (ald-robot-secrets.js) so chat,
       AI, memory and logs all use the same never-reveal rule. */
    if (window.aldRobotSecrets) return window.aldRobotSecrets.isSecretRequest(text);
    var t = String(text || "");
    if (/(password|passwd|secret|token|otp|api[\s_-]?key|seed phrase|private key|পাসওয়ার্ড|গোপন|টোকেন)/i.test(t)) return true;
    if (/\b\d{12,}\b/.test(t.replace(/[\s-]/g, ""))) return true; /* card-like number */
    if (/[A-Za-z0-9+/=_-]{32,}/.test(t)) return true; /* key-like string */
    return false;
  }

  function ask(text) {
    text = String(text || "").trim().slice(0, 600);
    if (!text || looksSecret(text)) return Promise.resolve(null);
    var messages = [{ role: "system", content: SYSTEM }]
      .concat(history.slice(-6))
      .concat([{ role: "user", content: text }]);
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 30000) : null;
    return fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "openai-fast", messages: messages }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) return null; /* 402 = free limit, page falls back */
      return r.json();
    }).then(function (data) {
      var out = data && data.choices && data.choices[0] && data.choices[0].message
        ? String(data.choices[0].message.content || "").trim() : "";
      if (!out) return null;
      out = out.slice(0, 1200);
      /* 41.15: an AI reply carrying secret-looking material is blocked
         completely; the page falls back to the robot's own safe reply. */
      if (window.aldRobotSecrets && !window.aldRobotSecrets.guardOutput(out)) return null;
      history.push({ role: "user", content: text });
      history.push({ role: "assistant", content: out });
      if (history.length > 12) history = history.slice(-12);
      return out;
    }).catch(function () {
      if (timer) clearTimeout(timer);
      return null;
    });
  }

  window.aldRobotAI = { ask: ask, looksSecret: looksSecret };
})();
