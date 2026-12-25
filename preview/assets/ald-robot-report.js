/* ALD Robot news count report + hide extra — SEPARATE FILE (41.18).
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
  var api = { countFrom: countFrom, reportText: reportText };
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
  label.textContent = reportText();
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
    label.textContent = reportText();
  });
  function refresh() { label.textContent = reportText(); }
  [800, 2000, 4500].forEach(function (ms) { setTimeout(refresh, ms); });
  ["tab-pending", "tab-published", "tab-rejected"].forEach(function (id) {
    if (typeof document === "undefined") return "—";
    var el = document.getElementById(id);
    if (el && window.MutationObserver) {
      new MutationObserver(refresh).observe(el, { childList: true, characterData: true, subtree: true });
    }
  });
})();
