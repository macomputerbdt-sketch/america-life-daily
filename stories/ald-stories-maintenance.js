/* 9.91.71 MAINTENANCE LOCK (Tanvir): Stories Admin one-click maintenance
   on/off, OWNER ONLY (server-checked ald_stories_check_admin). While ON,
   visitors see a maintenance screen with the owner's message + Admin
   Login button; Admin (review.html) always stays open so owner can turn
   it off. Fail-open: any error = site stays open. Separate Stories
   Supabase only; newspaper untouched. Only maintenance unlock, relocked. */
(function(){
"use strict";
var KEY="sb_publishable_fEwdcLPdWTKhmoMWJ2HU5Q_s-UIvcWJ";
var BASE="https://fvwruafwbvocowxyyjqw.supabase.co/rest/v1/rpc/";
var DEF="Stories is under maintenance right now. Please come back a little later. Thank you for your patience.";
function pw(){try{return sessionStorage.getItem("ald-admin-session-pw")||"";}catch(e){return "";}}
function rpc(name,body){
 return fetch(BASE+name,{method:"POST",
  headers:{"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json"},
  body:JSON.stringify(body||{})}).then(function(r){return r.text().then(function(t){
   var d=null;try{d=t?JSON.parse(t):null;}catch(e){}
   if(!r.ok)throw new Error((d&&(d.message||d.hint))||("HTTP "+r.status));
   return d;});});
}
var isAdmin=/\/stories\/review\.html$/.test(location.pathname);
/* ---- visitor maintenance screen ---- */
function showScreen(msg){
 if(document.getElementById("ald-stories-maintenance-screen"))return;
 var s=document.createElement("div");
 s.id="ald-stories-maintenance-screen";s.setAttribute("role","alert");
 s.style.cssText="position:fixed;inset:0;height:100dvh;z-index:2147483000;display:grid;place-items:center;padding:16px;overflow:hidden;box-sizing:border-box;background:radial-gradient(900px 500px at 50% -10%,#b45309 0%,transparent 60%),linear-gradient(160deg,#1c1206,#2a1a08 55%,#3a2408);color:#fff;font-family:system-ui,-apple-system,'Segoe UI',Arial,sans-serif;text-align:center";
 var box=document.createElement("div");box.style.maxWidth="520px";
 box.innerHTML='<div style="display:flex;justify-content:center;gap:6px;margin-bottom:12px" aria-hidden="true">'
  +'<span style="display:grid;place-items:center;width:42px;height:42px;border-radius:10px;font-size:26px;font-weight:900;background:#003d99">A</span>'
  +'<span style="display:grid;place-items:center;width:42px;height:42px;border-radius:10px;font-size:26px;font-weight:900;background:#e8112d">L</span>'
  +'<span style="display:grid;place-items:center;width:42px;height:42px;border-radius:10px;font-size:26px;font-weight:900;background:#003d99">D</span></div>'
  +'<div style="font-size:36px;line-height:1" aria-hidden="true">🛠️</div>'
  +'<h1 style="font-size:clamp(22px,6vw,27px);margin:8px 0 4px">We will be back soon</h1>'
  +'<div style="width:72px;height:4px;border-radius:99px;background:linear-gradient(90deg,#ffd700,#e8112d);margin:10px auto"></div>';
 var p=document.createElement("p");
 p.style.cssText="line-height:1.75;color:#fde68a;font-size:16px;margin:0;white-space:pre-wrap";
 p.textContent=(msg&&String(msg).trim())?String(msg).trim():DEF;
 var a=document.createElement("a");
 a.className="notranslate";a.setAttribute("translate","no");
 a.href="/stories/review.html";a.textContent="🔐 Admin Login";
 a.style.cssText="display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;margin-top:22px;padding:13px 30px;border-radius:999px;background:linear-gradient(135deg,#b45309,#92400e);color:#fff;text-decoration:none;font-weight:900;font-size:17px;box-shadow:0 10px 26px rgba(180,83,9,.45);white-space:nowrap";
 box.appendChild(p);box.appendChild(a);s.appendChild(box);
 document.body.appendChild(s);
 document.documentElement.style.overflow="hidden";
}
function checkPublic(){
 if(isAdmin)return;
 rpc("ald_stories_maintenance_status",{}).then(function(d){
  if(d&&d.enabled===true)showScreen(d.message);
 }).catch(function(){/* fail-open: never lock readers out on an error */});
}
/* ---- Admin one-click toggle (owner only) ---- */
var enabled=null,busy=false,btn=null,note=null,statusEl=null,msgEl=null,saveBtn=null;
function paint(){
 if(!btn)return;
 if(enabled===null){
  statusEl.textContent="● Maintenance: checking…";
  btn.textContent="⏳ Please wait";btn.disabled=true;
  if(saveBtn)saveBtn.disabled=true;return;
 }
 statusEl.textContent=enabled?"● Maintenance ON — visitors see the maintenance screen"
                             :"● Maintenance OFF — Stories is open for everyone";
 statusEl.style.color=enabled?"#dc2626":"#16a34a";
 btn.textContent=enabled?"▶ Turn Maintenance OFF (open Stories)":"⏹ Turn Maintenance ON";
 btn.style.background=enabled?"linear-gradient(135deg,#16a34a,#0066ff)"
                              :"linear-gradient(135deg,#dc2626,#991b1b)";
 btn.disabled=busy;if(saveBtn)saveBtn.disabled=busy;
}
function apply(d){
 enabled=!!(d&&d.enabled===true);
 if(msgEl&&d&&typeof d.message==="string"&&d.message.trim())msgEl.value=d.message;
 paint();
}
function load(){
 rpc("ald_stories_maintenance_status",{}).then(apply).catch(function(){
  enabled=null;paint();
  if(note)note.textContent="Maintenance backend is being activated (SQL setup pending).";
 });
}
function setState(nextEnabled){
 if(busy||enabled===null)return;
 busy=true;paint();
 rpc("ald_stories_maintenance_set",{p_password:pw(),p_enabled:nextEnabled,
   p_message:msgEl?msgEl.value.trim():""}).then(function(d){
  busy=false;apply(d);
  if(note)note.textContent=enabled
   ?"🛠️ Maintenance ON. Visitors now see the maintenance screen. Admin stays open."
   :"✅ Maintenance OFF. Stories is open for everyone again.";
 }).catch(function(e){
  busy=false;paint();
  if(note)note.textContent="Could not save: "+e.message+" (owner only — log in as Owner first)";
 });
}
function initAdmin(){
 var sec=document.querySelector('[data-section="maintenance"]');
 if(!sec||document.getElementById("ald-stories-maintenance"))return;
 var card=document.createElement("div");
 card.id="ald-stories-maintenance";
 card.style.cssText="border:2px solid #fde68a;border-radius:18px;padding:16px;margin:14px 0;display:grid;gap:10px";
 var title=document.createElement("b");
 title.textContent="🛠️ Stories Maintenance — one-click on / off (owner only)";
 title.style.cssText="font-size:18px";
 statusEl=document.createElement("div");
 statusEl.setAttribute("aria-live","polite");
 statusEl.style.cssText="font-weight:900;font-size:16px;color:#64748b";
 var label=document.createElement("label");
 label.textContent="Visitor message (shown on the maintenance screen)";
 label.style.cssText="font-weight:800;font-size:14px";
 msgEl=document.createElement("textarea");
 msgEl.id="ald-stories-maintenance-msg";msgEl.rows=3;msgEl.maxLength=500;
 msgEl.placeholder=DEF;
 msgEl.style.cssText="width:100%;box-sizing:border-box;padding:12px;border:2px solid rgba(120,140,180,.55);border-radius:14px;font-size:16px;background:transparent;color:inherit";
 btn=document.createElement("button");
 btn.type="button";btn.id="ald-stories-maintenance-btn";
 btn.style.cssText="min-height:56px;border:0;border-radius:999px;padding:16px 26px;color:#fff;font-weight:900;font-size:18px;cursor:pointer;box-shadow:0 10px 26px rgba(20,33,61,.28)";
 btn.addEventListener("click",function(){setState(!enabled);});
 saveBtn=document.createElement("button");
 saveBtn.type="button";saveBtn.id="ald-stories-maintenance-save";
 saveBtn.textContent="💾 Save visitor message";
 saveBtn.style.cssText="min-height:50px;border:0;border-radius:999px;padding:13px 22px;color:#fff;font-weight:900;font-size:16px;cursor:pointer;background:linear-gradient(135deg,#5b3a1e,#b45309)";
 saveBtn.addEventListener("click",function(){setState(enabled);});
 note=document.createElement("p");
 note.setAttribute("aria-live","polite");
 note.style.cssText="margin:0;color:#64748b;font-size:13.5px;line-height:1.55";
 note.textContent="One click turns maintenance on or off. While ON, visitors see the maintenance screen with your message; Admin always stays open so you can turn it off. Owner only.";
 card.appendChild(title);card.appendChild(statusEl);
 card.appendChild(label);card.appendChild(msgEl);
 card.appendChild(btn);card.appendChild(saveBtn);card.appendChild(note);
 sec.appendChild(card);
 paint();load();
}
function init(){if(isAdmin)initAdmin();else checkPublic();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
else init();
})();
