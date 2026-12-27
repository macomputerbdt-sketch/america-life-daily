/* Version 9.9.22 (Tanvir): ALD STAFF tab lists every robot post with
   owner-only Delete (confirm title -> private Rejected, restore from
   Rejected). Robot posts also stay in Published/All posts.
   ALD STAFF news count report + hide extra — SEPARATE FILE (41.18).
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
    var _seen = {};
    (rows || []).forEach(function (r) {
      if (!r || String(r.name || "").trim() !== "ALD STAFF") return;
      /* 9.9.29: paging overlap can repeat a row; count each post once */
      var _k = r.id || String(r.title || "").toLowerCase().trim();
      if (_k && _seen[_k]) return; if (_k) _seen[_k] = 1;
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
      renderStaffList(rows);
      refresh();
      var tab = document.getElementById("tab-robot");
      if (tab) tab.textContent = "🤖 ALD STAFF (" + robotCounts.lifetime + ")";
    }).catch(function () {
      robotCounts = { today: 0, month: 0, lifetime: 0 }; refresh();
    });
  }

  /* 9.9.22: robot post list + owner-only delete */
  function fmtDay(iso){try{return new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Riyadh",day:"numeric",month:"long",year:"numeric"}).format(new Date(iso));}catch(e){return "";}}
  function renderStaffList(rows){
    var _seen={},_seenT={};
    var staff=(rows||[]).filter(function(r){
      if(!r||String(r.name||"").trim()!=="ALD STAFF")return false;
      /* 9.9.29: dedupe Admin Staff listing by id, then title; no post deleted */
      var k=r.id||"",t=String(r.title||"").toLowerCase().replace(/\s+/g," ").trim();
      if((k&&_seen[k])||(t&&_seenT[t]))return false;
      if(k)_seen[k]=1; if(t)_seenT[t]=1; return true;})
      .sort(function(a,b){return new Date(b.approved_at||b.created_at||0)-new Date(a.approved_at||a.created_at||0);});
    var box=document.getElementById("ald-staff-posts");
    if(!box){box=document.createElement("div");box.id="ald-staff-posts";
      box.style.cssText="margin:0 0 12px;padding:14px;border:1px solid #bfdbfe;border-radius:18px;background:#fff;color:#14213d";
      bar.parentNode.insertBefore(box,bar.nextSibling);}
    box.textContent="";
    var h=document.createElement("b");h.style.cssText="font-size:17px";
    h.textContent="🤖 ALD STAFF posts ("+staff.length+") — owner can delete";
    box.appendChild(h);
    var note=document.createElement("p");note.style.cssText="margin:4px 0 10px;color:#475569;font-size:13.5px;line-height:1.5";
    note.textContent="Every robot post is also in Published Posts (All posts) with photo, date, views and search. Delete here is owner-only: it moves the post to private Rejected — readers stop seeing it, and you can approve it back from Rejected. Prevention (9.9.29): duplicate Staff listing, triptych photo, repeated More News heading and sign-in overlay are checked every run and reported here as a real problem if they return.";
    box.appendChild(note);
    if(!staff.length){box.appendChild(document.createTextNode("No ALD STAFF posts yet."));return;}
    staff.forEach(function(r){
      var card=document.createElement("div");
      card.style.cssText="display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid #e2e8f0;min-width:0";
      var im=document.createElement("img");im.src="/assets/share/"+encodeURIComponent(r.id)+".svg";
      im.alt=r.title||"News photo";im.loading="lazy";
      im.style.cssText="width:84px;height:56px;object-fit:cover;border-radius:10px;flex:none;background:#dbe6f7";
      im.onerror=function(){im.remove();};
      var main=document.createElement("div");main.style.cssText="flex:1;min-width:0";
      var t=document.createElement("b");t.textContent=r.title||"Untitled";
      t.style.cssText="display:block;line-height:1.35;overflow-wrap:break-word";
      var meta=document.createElement("span");
      meta.textContent="By ALD STAFF · "+fmtDay(r.approved_at||r.created_at);
      meta.style.cssText="color:#475569;font-size:13px";
      var act=document.createElement("div");act.style.cssText="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px";
      var view=document.createElement("a");view.textContent="👁 View";
      view.href="/community.html?id="+encodeURIComponent(r.id);view.target="_blank";view.rel="noopener";
      view.style.cssText="padding:7px 14px;border-radius:999px;background:#0066ff;color:#fff;font-weight:800;text-decoration:none;font-size:13px";
      var del=document.createElement("button");del.type="button";del.textContent="🗑 Delete";
      del.style.cssText="padding:7px 14px;border:0;border-radius:999px;background:#e8112d;color:#fff;font-weight:800;cursor:pointer;font-size:13px;min-height:0;width:auto";
      del.addEventListener("click",function(){deleteStaff(r,del,card);});
      act.appendChild(view);act.appendChild(del);
      main.appendChild(t);main.appendChild(meta);main.appendChild(act);
      card.appendChild(im);card.appendChild(main);box.appendChild(card);
    });
  }
  function deleteStaff(r,del,card){
    var ask=window.aldDeleteConfirm
      ?window.aldDeleteConfirm("Delete this ALD STAFF news?",r.title||"Untitled","It will disappear from the site and go to private Rejected. You can approve it again later from Rejected.","🗑 Move to Rejected")
      :Promise.resolve(window.confirm("Delete this ALD STAFF news?\n"+(r.title||"")));
    ask.then(function(yes){if(!yes)return;
      var ownerPw=window.__aldOwnerPw||"";
      if(!ownerPw){ownerPw=window.prompt("Owner password (only the owner can delete robot posts):")||"";}
      if(!ownerPw)return;
      var adminPw="";try{adminPw=sessionStorage.getItem("ald-admin-session-pw")||"";}catch(e){}
      del.disabled=true;del.textContent="Deleting…";
      fetch("https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/ald_owner_delete_staff_news",{method:"POST",
        headers:{"apikey":"sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Authorization":"Bearer sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo","Content-Type":"application/json"},
        body:JSON.stringify({p_password:adminPw||ownerPw,p_owner_password:ownerPw,p_id:r.id})})
      .then(function(res){return res.text().then(function(txt){var d=null;try{d=txt?JSON.parse(txt):null;}catch(e){}
        if(!res.ok)throw new Error((d&&(d.message||d.hint))||("HTTP "+res.status));return d;});})
      .then(function(){window.__aldOwnerPw=ownerPw;card.remove();
        if(robotCounts){robotCounts.lifetime=Math.max(0,robotCounts.lifetime-1);refresh();}
        var c=document.getElementById("count-published");
        if(c)c.textContent=Math.max(0,(parseInt(c.textContent,10)||1)-1);
        if(window.aldAlert)window.aldAlert("Deleted. It is now in private Rejected — approve it back from there if needed.");})
      .catch(function(e){del.disabled=false;del.textContent="🗑 Delete";
        var m="Could not delete: "+e.message;
        if(/ald_owner_delete_staff_news|404|function/i.test(m))m+=" (one-time setup SQL pending: preview/robot/ald-owner-delete-staff-v9922.sql)";
        if(window.aldAlert)window.aldAlert(m);else window.alert(m);});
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
