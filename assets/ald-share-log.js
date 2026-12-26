/* Version 9.9.7: Admin Share Log (owner only), same setup as Stories.
   ALD STAFF checks every hour, shares at most once per hour in a safe
   legitimate place (rotate + cooldown, skip+log if none - never spam).
   Counters Today / Month / Lifetime (Asia/Riyadh, shared only).
   Delete All removes share LOG entries only, never news. */
(function () {
  "use strict";
  var panel = document.getElementById("admin-panel");
  if (!panel || document.getElementById("tab-sharelog")) return;
  var tabs = panel.querySelector(".admin-tabs");
  if (!tabs) return;
  var KEY = "sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo";
  function rpc(name, body) {
    return fetch("https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/" + name, {
      method: "POST",
      headers: { apikey: KEY, Authorization: "Bearer " + KEY,
                 "Content-Type": "application/json" },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (j) {
        if (!r.ok) throw new Error((j && (j.message || j.error)) || "setup pending");
        return j;
      });
    });
  }
  function pw() {
    try { return sessionStorage.getItem("ald-admin-session-pw") ||
                 window.__aldOwnerPw || ""; }
    catch (e) { return window.__aldOwnerPw || ""; }
  }
  var tab = document.createElement("button");
  tab.type = "button"; tab.className = "admin-tab"; tab.id = "tab-sharelog";
  tab.setAttribute("role", "tab"); tab.setAttribute("aria-selected", "false");
  tab.style.cssText = "background:linear-gradient(135deg,#0e7490,#155e75);color:#fff;border-color:#0e7490";
  tab.innerHTML = "📣 Share Log<span class=\"count\" id=\"count-sharelog\">…</span>";
  var robotTab = document.getElementById("tab-robot");
  if (robotTab && robotTab.nextSibling) tabs.insertBefore(tab, robotTab.nextSibling);
  else tabs.appendChild(tab);

  var sec = document.createElement("section");
  sec.className = "admin-section"; sec.id = "admin-sharelog";
  sec.style.display = "none";
  sec.innerHTML =
    "<h2>📣 Share Log (owner only)</h2>" +
    "<p>Where ALD STAFF shared the site each hour — and hours it skipped " +
    "because no safe new place was ready (never spam). Private — admin only.</p>" +
    "<div class=\"visitor-tiles\">" +
    "<div class=\"visitor-tile today\"><span class=\"vnum\" id=\"slog-today\">…</span><span class=\"vlabel\">📣 Shared today</span></div>" +
    "<div class=\"visitor-tile yesterday\"><span class=\"vnum\" id=\"slog-month\">…</span><span class=\"vlabel\">📅 Shared this month</span></div>" +
    "<div class=\"visitor-tile total\"><span class=\"vnum\" id=\"slog-lifetime\">…</span><span class=\"vlabel\">✅ Shared lifetime (all time)</span></div>" +
    "<div class=\"visitor-tile total\"><span class=\"vnum\" id=\"slog-total\">…</span><span class=\"vlabel\">📣 Total entries</span></div>" +
    "<div class=\"visitor-tile yesterday\"><span class=\"vnum\" id=\"slog-skipped\">…</span><span class=\"vlabel\">⏭️ Skipped (no safe place)</span></div>" +
    "</div>" +
    "<p>Counters count ✅ Shared only (Saudi time). Skipped hours are not counted as shares.</p>" +
    "<p><button type=\"button\" id=\"slog-delete-all\" style=\"min-height:44px;border:0;border-radius:999px;padding:12px 20px;background:#e8112d;color:#fff;font-weight:900;cursor:pointer\">🗑 Delete all share data</button></p>" +
    "<p id=\"slog-msg\" style=\"color:#b30d22;font-weight:700\"></p>" +
    "<div id=\"slog-list\"></div>";
  var robotSec = document.getElementById("admin-robot");
  if (robotSec && robotSec.parentNode) robotSec.parentNode.insertBefore(sec, robotSec.nextSibling);
  else panel.appendChild(sec);

  var total = 0;
  function set(id, v) { var e = document.getElementById(id); if (e) e.textContent = v; }
  function load() {
    if (!pw()) { set("slog-msg", "🔒 Owner only. Log in as owner first."); return; }
    rpc("ald_share_list", { p_password: pw() }).then(function (r) {
      if (!r || !r.ok) throw new Error("Share log could not load.");
      total = r.total || 0;
      set("slog-today", r.shared_today); set("slog-month", r.shared_month);
      set("slog-lifetime", r.shared_lifetime); set("slog-total", total);
      set("slog-skipped", r.skipped || 0); set("count-sharelog", total);
      set("slog-msg", "");
      var box = document.getElementById("slog-list"); box.textContent = "";
      var rows = r.items || [];
      if (!rows.length) box.textContent = "📣 No share entries yet. ALD STAFF checks every hour and logs here.";
      rows.forEach(function (m) {
        var c = document.createElement("article");
        c.style.cssText = "border:1px solid #dbeafe;border-radius:14px;padding:12px;margin:0 0 10px;background:#fff;color:#14213d";
        var when = m.created_at;
        try { when = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Riyadh",
          day: "2-digit", month: "short", year: "numeric", hour: "2-digit",
          minute: "2-digit", hour12: true }).format(new Date(m.created_at)) + " (Saudi time)"; } catch (e) {}
        var b = document.createElement("b");
        b.textContent = (m.status === "shared" ? "✅ Shared" : "⏭️ Skipped") + " — " + (m.place || "—");
        var p = document.createElement("p"); p.textContent = when;
        c.appendChild(b); c.appendChild(p);
        if (m.story_url && /^https:\/\//.test(m.story_url)) {
          var a = document.createElement("a");
          a.href = m.story_url; a.target = "_blank"; a.rel = "noopener";
          a.textContent = m.story_url; c.appendChild(a);
        }
        if (m.note) { var n = document.createElement("p"); n.textContent = m.note; c.appendChild(n); }
        box.appendChild(c);
      });
    }).catch(function (e) {
      set("count-sharelog", "!");
      set("slog-msg", "Share log setup pending: run ald-share-log-v997.sql in the newspaper Supabase. (" + ((e && e.message) || "error") + ")");
    });
  }
  tab.addEventListener("click", load);
  document.getElementById("slog-delete-all").addEventListener("click", function () {
    if (!pw()) { alert("Owner only."); return; }
    if (!confirm("Delete ALL share data (" + total + " entries) permanently? News will not be deleted. This cannot be undone.")) return;
    rpc("ald_share_delete_all", { p_password: pw() }).then(function (r) {
      if (r && r.ok) { alert("Deleted " + (r.deleted || 0) + " share entries."); load(); }
      else alert("Delete failed.");
    }).catch(function (e) { alert("Delete failed: " + ((e && e.message) || "error")); });
  });
  window.__aldShareLogLoad = load;
})();
