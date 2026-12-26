/* ALD STAFF news count report + hide extra — SEPARATE FILE (41.18).
   Version 9.8: Admin robot tab also shows ALD STAFF upload count
   Today / Month / Lifetime (Asia/Riyadh), from public approved news
   where name='ALD STAFF'. No private data, no new SQL.
   Admin robot folder only: shows Waiting/Published/Rejected news
   counts (read from the Admin tab badges, no new data sent anywhere),
   hides the extra detail cards by default so the folder stays clear,
   and can clear only the robot chat log. It never deletes news,
   never changes the site, and never shows secret/private data. */
(function () {
  "use strict";
  function countFrom(id) {
    if (typeof document === "undefined") return "—";
    var el = document.getElementById(id);
    if (!el) return "—";
    var m = String(el.textContent || "").match(/(\d[\d,]*)\s*$/);
    return m ? m[1] : "—";
  }
  function reportText() {
    return "📰 News count — Waiting: " + countFrom("tab-pending") +
      " · Published: " + countFrom("tab-published") +
      " · Rejected: " + countFrom("tab-rejected");
  }
  var robotCounts = null;
  function riyadhDay(d) {
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh",
      year: "numeric", month: "2-digit", day: "2-digit" }).format(d); }
    catch (e) { return d.toISOString().slice(0, 10); }
  }
  function countRobotUploads(rows, now) {
    var today = riyadhDay(now || new Date()), month = today.slice(0, 7);
    var c = { today: 0, month: 0, lifetime: 0 };
    (rows || []).forEach(function (r) {
      if (!r || String(r.name || "").trim() !== "ALD STAFF") return;
      c.lifetime += 1;
      var when = new Date(r.approved_at || r.created_at || 0);
      if (isNaN(when)) return;
      var day = riyadhDay(when);
      if (day === today) c.today += 1;
      if (day.slice(0, 7) === month) c.month += 1;
    });
    return c;
  }
  function robotText() {
    if (!robotCounts) return "🤖 ALD STAFF uploads — counting…";
    return "🤖 ALD STAFF uploads — Today: " + robotCounts.today +
      " · Month: " + robotCounts.month +
      " · Lifetime: " + robotCounts.lifetime;
  }
  var api = { countFrom: countFrom, reportText: reportText,
              countRobotUploads: countRobotUploads, robotText: robotText };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window === "undefined" || typeof document === "undefined") return;
  window.aldRobotReport = api;

  var section = document.getElementById("admin-robot");
  if (!section || document.getElementById("ald-robot-report")) return;
  var bar = document.createElement("div");
  bar.id = "ald-robot-report";
  bar.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin:0 0 12px;padding:13px 15px;border-radius:18px;background:linear-gradient(135deg,#071a33,#0066ff);color:#fff;box-shadow:0 10px 26px rgba(0,102,255,.35)";
  var label = document.createElement("b");
  label.id = "ald-robot-report-text";
  label.style.cssText = "font-size:16px;line-height:1.5";
  label.textContent = robotText() + "  |  " + reportText();
  var btns = document.createElement("div");
  btns.style.cssText = "display:flex;gap:8px;flex-wrap:wrap";
  function makeBtn(text, bg, color) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = text;
    b.style.cssText = "min-height:44px;border:0;border-radius:999px;padding:11px 17px;background:" + bg + ";color:" + color + ";font-weight:900;cursor:pointer";
    return b;
  }
  var toggle = makeBtn("👀 Show extra", "#ffd700", "#14213d");
  var clear = makeBtn("🧹 Clear chat", "#e2e8f0", "#14213d");
  btns.appendChild(toggle); btns.appendChild(clear);
  bar.appendChild(label); bar.appendChild(btns);
  var grid = section.querySelector(":scope > div");
  if (grid) section.insertBefore(bar, grid); else section.appendChild(bar);

  /* Hide extra detail cards by default: chat stays, folder stays clear. */
  section.classList.add("ald-robot-compact");
  toggle.addEventListener("click", function () {
    var compact = section.classList.toggle("ald-robot-compact");
    toggle.textContent = compact ? "👀 Show extra" : "🙈 Hide extra";
  });
  clear.addEventListener("click", function () {
    var log = document.getElementById("ald-talk-log");
    if (log) log.textContent = "";
    refresh();
  });
  function refresh() { label.textContent = robotText() + "  |  " + reportText(); }
  function loadRobotCounts() {
    var SB = "https://rvbtvnmmztkggtbamxsh.supabase.co";
    var KEY = "sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo";
    var all = [];
    function page(off) {
      return fetch(SB + "/rest/v1/rpc/ald_approved_light_page", {
        method: "POST",
        headers: { "apikey": KEY, "Authorization": "Bearer " + KEY,
                   "Content-Type": "application/json" },
        body: JSON.stringify({ p_limit: 50, p_offset: off })
      }).then(function (r) { return r.json(); }).then(function (d) {
        d = Array.isArray(d) ? d : [];
        all = all.concat(d);
        if (d.length === 50 && off < 1000) return page(off + 50);
        return all;
      });
    }
    page(0).then(function (rows) {
      robotCounts = countRobotUploads(rows);
      refresh();
      var tab = document.getElementById("tab-robot");
      if (tab) tab.textContent = "🤖 ALD STAFF (" + robotCounts.lifetime + ")";
    }).catch(function () {
      robotCounts = { today: 0, month: 0, lifetime: 0 }; refresh();
    });
  }
  loadRobotCounts();
  [800, 2000, 4500].forEach(function (ms) { setTimeout(refresh, ms); });
  ["tab-pending", "tab-published", "tab-rejected"].forEach(function (id) {
    if (typeof document === "undefined") return "—";
    var el = document.getElementById(id);
    if (el && window.MutationObserver) {
      new MutationObserver(refresh).observe(el, { childList: true, characterData: true, subtree: true });
    }
  });
})();
