/* Version 53 live: maintenance Admin button visible without scrolling.
   Separate file. Admin one-click toggle; public pages show a beautiful
   maintenance screen while ON, with an Admin Login button at the bottom
   of that screen (the footer Admin link is hidden behind it), so the
   owner can always enter Admin and turn maintenance off. Admin pages
   never show the screen. Fail-open: any error = site stays open.
   Preview-only demo: /preview/...?maintenance-demo=1 forces the screen
   so the owner can check it while maintenance is OFF. */
(function(){
"use strict";
var KEY="sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo";
var BASE="https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/";
function pw(){try{return sessionStorage.getItem("ald-admin-session-pw")||"";}catch(e){return "";}}
function rpc(name,body){
 return fetch(BASE+name,{method:"POST",
  headers:{"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json"},
  body:JSON.stringify(body||{})}).then(function(r){return r.text().then(function(t){
   var d=null;try{d=t?JSON.parse(t):null;}catch(e){}
   if(!r.ok)throw new Error((d&&(d.message||d.hint))||("HTTP "+r.status));
   return d;});});
}
var isAdmin=/\/admin\.html$/.test(location.pathname);
/* ---- public maintenance screen ---- */
function showScreen(){
 if(document.getElementById("ald-maintenance-screen"))return;
 var s=document.createElement("div");
 s.id="ald-maintenance-screen";
 s.setAttribute("role","alert");
 s.style.cssText="position:fixed;inset:0;height:100dvh;z-index:2147483000;display:grid;place-items:center;padding:16px;overflow:hidden;box-sizing:border-box;background:radial-gradient(900px 500px at 50% -10%,#1d4ed8 0%,transparent 60%),linear-gradient(160deg,#071633,#0b1e3a 55%,#0a2a5e);color:#fff;font-family:system-ui,-apple-system,'Segoe UI',Arial,sans-serif;text-align:center";
 s.innerHTML='<div style="max-width:520px">'
  +'<div style="display:flex;justify-content:center;gap:6px;margin-bottom:12px" aria-hidden="true">'
  +'<span style="display:grid;place-items:center;width:42px;height:42px;border-radius:10px;font-size:26px;font-weight:900;background:#003d99">A</span>'
  +'<span style="display:grid;place-items:center;width:42px;height:42px;border-radius:10px;font-size:26px;font-weight:900;background:#e8112d">L</span>'
  +'<span style="display:grid;place-items:center;width:42px;height:42px;border-radius:10px;font-size:26px;font-weight:900;background:#003d99">D</span></div>'
  +'<div style="font-size:36px;line-height:1" aria-hidden="true">🛠️</div>'
  +'<h1 style="font-size:clamp(22px,6vw,27px);margin:8px 0 4px">We will be back soon</h1>'
  +'<div style="width:72px;height:4px;border-radius:99px;background:linear-gradient(90deg,#ffd700,#e8112d);margin:10px auto"></div>'
  +'<p style="line-height:1.75;color:#dbeafe;font-size:16px;margin:0">America Life Daily is under maintenance right now. Please come back a little later. Thank you for your patience.</p>'
  +'<a class="notranslate" translate="no" href="/admin.html" style="display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;margin-top:22px;padding:13px 30px;border-radius:999px;background:linear-gradient(135deg,#7c3aed,#0066ff);color:#fff;text-decoration:none;font-weight:900;font-size:17px;box-shadow:0 10px 26px rgba(0,102,255,.45);white-space:nowrap">🔐 Admin Login</a>'
  +'</div>';
 document.body.appendChild(s);
 document.documentElement.style.overflow="hidden";
}
function checkPublic(){
 if(isAdmin)return;
 if(location.pathname.indexOf("/preview/")===0&&/[?&]maintenance-demo=1(&|$)/.test(location.search)){showScreen();return;}
 rpc("ald_maintenance_status",{}).then(function(d){
  if(d&&d.enabled===true)showScreen();
 }).catch(function(){/* fail-open: never lock readers out on an error */});
}
/* ---- Admin toggle card ---- */
var enabled=null,busy=false,btn=null,note=null,statusEl=null;
function paint(){
 if(!btn)return;
 if(enabled===null){
  statusEl.textContent="● Maintenance: checking…";
  btn.textContent="⏳ Please wait";btn.disabled=true;return;
 }
 statusEl.textContent=enabled?"● Maintenance ON — readers see the maintenance screen"
                             :"● Maintenance OFF — site is open for everyone";
 statusEl.style.color=enabled?"#dc2626":"#16a34a";
 btn.textContent=enabled?"▶ Turn Maintenance OFF (open site)":"⏹ Turn Maintenance ON";
 btn.style.background=enabled?"linear-gradient(135deg,#16a34a,#0066ff)"
                              :"linear-gradient(135deg,#dc2626,#991b1b)";
 btn.disabled=busy;
}
function load(){
 rpc("ald_maintenance_status",{}).then(function(d){
  enabled=!!(d&&d.enabled===true);paint();
 }).catch(function(){
  enabled=null;paint();
  if(note)note.textContent="Maintenance backend is being activated. Preview only until live approval.";
 });
}
function toggle(){
 if(busy||enabled===null)return;
 busy=true;paint();
 rpc("ald_maintenance_set",{p_password:pw(),p_enabled:!enabled}).then(function(d){
  enabled=!!(d&&d.enabled===true);busy=false;paint();
  if(note)note.textContent=enabled
   ?"🛠️ Maintenance ON. Readers now see the maintenance screen. Admin stays open."
   :"✅ Maintenance OFF. The site is open for everyone again.";
 }).catch(function(e){
  busy=false;paint();
  if(note)note.textContent="Could not save: "+e.message;
 });
}
function initAdmin(){
 var sec=document.getElementById("admin-robot");
 if(!sec||document.getElementById("ald-maintenance"))return;
 var card=document.createElement("div");
 card.id="ald-maintenance";
 card.style.cssText="border:2px solid #fde68a;border-radius:18px;padding:16px;background:#fff;margin:14px 0;display:grid;gap:10px";
 var title=document.createElement("b");
 title.textContent="🛠️ Site Maintenance — on / off";
 title.style.cssText="font-size:18px;color:#14213d";
 statusEl=document.createElement("div");
 statusEl.setAttribute("aria-live","polite");
 statusEl.style.cssText="font-weight:900;font-size:16px;color:#64748b";
 btn=document.createElement("button");
 btn.type="button";btn.id="ald-maintenance-btn";
 btn.style.cssText="min-height:56px;border:0;border-radius:999px;padding:16px 26px;color:#fff;font-weight:900;font-size:19px;cursor:pointer;box-shadow:0 10px 26px rgba(20,33,61,.28)";
 btn.addEventListener("click",toggle);
 note=document.createElement("p");
 note.setAttribute("aria-live","polite");
 note.style.cssText="margin:0;color:#64748b;font-size:13.5px;line-height:1.55";
 note.textContent="One click turns maintenance on or off. While ON, readers see a maintenance screen; Admin always stays open so you can turn it off.";
 card.appendChild(title);card.appendChild(statusEl);
 card.appendChild(btn);card.appendChild(note);
 var power=document.getElementById("ald-robot-power");
 if(power&&power.parentNode===sec)sec.insertBefore(card,power.nextSibling);
 else{var grid=sec.querySelector("div");if(grid)sec.insertBefore(card,grid);else sec.appendChild(card);}
 paint();load();
}
function init(){if(isAdmin)initAdmin();else checkPublic();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
else init();
})();
