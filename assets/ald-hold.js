/* Version 9.9.73 LOCKED easy Hold approve (Tanvir): non-sensitive = ONE tap approve, no confirm; sensitive (death/war/election/attack...) keeps warning confirm; card removed in place, no reload/jitter. Admin Hold folder. ALD STAFF holds live here,
   separate from Waiting. Separate file: other Admin/robot/translate
   work must not touch this; this file touches nothing else. */
(function(){
"use strict";
var KEY="sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo";
var CATS={"top-headlines":"Top Headlines","money-benefits":"Money & Benefits","jobs-immigration":"Jobs & Immigration","weather-health":"Weather & Health","consumer-alerts":"Consumer Alerts","world":"World","others":"Others"};
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
function pw(){try{return sessionStorage.getItem("ald-admin-session-pw")||"";}catch(e){return "";}}
function rpc(name,body){
 body=body||{};body.p_password=pw();
 return fetch("https://rvbtvnmmztkggtbamxsh.supabase.co/rest/v1/rpc/"+name,{method:"POST",
  headers:{"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json"},
  body:JSON.stringify(body)}).then(function(r){return r.text().then(function(t){
   var d=null;try{d=t?JSON.parse(t):null;}catch(e){}
   if(!r.ok)throw new Error((d&&(d.message||d.hint))||("HTTP "+r.status));
   return d;});});
}
function isSensitive(r){
 var t=((r.title||"")+" "+(r.hold_reason||"")).toLowerCase();
 return /\b(killed|killing|death|dead|died|dies|murder|stabbed|shooting|shot|blast|explosion|airstrike|air strike|attack|war|missile|drone strike|election|elected|votes?|voting|arrested|charged|rape|suicide|hostage|terror|bomb)\b/.test(t);
}
function isHold(){return /^#\/?hold\b/.test(location.hash||"");}
function apply(){
 var sec=document.getElementById("admin-sec-hold");if(!sec)return;
 var panel=document.getElementById("admin-panel");
 if(!isHold()){sec.style.display="none";return;}
 if(panel&&panel.style.display==="none")return;
 var tabs=panel?panel.querySelector(".admin-tabs"):null;
 if(tabs)tabs.style.display="none";
 ["ald-folder-home","admin-search","ald-owner-row"].forEach(function(id){
  var e=document.getElementById(id);if(e)e.style.display="none";});
 document.querySelectorAll("#admin-panel .admin-section").forEach(function(s){
  if(s!==sec)s.style.display="none";});
 ["admin-visitors","admin-notification","admin-robot","admin-copyright",
  "storage-always","admin-storage","admin-security","admin-copycheck",
  "admin-duplicates","admin-warnings","admin-messages","owner-setup",
  "manage-admins"].forEach(function(id){
  var e=document.getElementById(id);if(e)e.style.display="none";});
 var bar=document.getElementById("ald-folder-bar");
 if(bar){bar.style.display="flex";
  var t=document.getElementById("ald-folder-title");
  if(t)t.textContent="📁 ✋ Hold";}
 sec.style.display="";
 load();
}
function render(rows){
 var list=document.getElementById("hold-list");if(!list)return;
 rows=Array.isArray(rows)?rows:[];
 var c=document.getElementById("count-hold");if(c)c.textContent=rows.length;
 list.textContent="";
 if(!rows.length){list.appendChild(el("p","admin-empty","🎉 No news on Hold. All clear!"));return;}
 var hint=el("p","admin-empty","✋ Human check: tap ✓ Approve once — it publishes at once. ⚠️ Sensitive news asks once more, for safety.");
 hint.style.cssText="text-align:left;font-weight:700;padding:12px 14px;border-radius:14px;background:rgba(245,158,11,.16)";
 list.appendChild(hint);
 rows.forEach(function(r){
  var card=el("div","review-card");
  card.appendChild(el("div","kicker",CATS[r.category]||r.category||""));
  card.appendChild(el("h3",null,r.title||"Untitled"));
  var dt="";try{dt=new Date(r.held_at||r.created_at).toLocaleString("en-GB",
   {day:"numeric",month:"long",year:"numeric",hour:"numeric",minute:"2-digit"});}catch(e){}
  card.appendChild(el("p","meta","By "+(r.name||"Reader")+(dt?" · "+dt:"")));
  var reason=el("p","ald-source");
  reason.appendChild(el("strong",null,"✋ Hold by ALD STAFF: "));
  reason.appendChild(document.createTextNode(r.hold_reason||"Needs human check"));
  card.appendChild(reason);
  if(r.photo_data&&/^data:image\/(jpeg|png|webp);base64,/.test(r.photo_data)){
   var im=document.createElement("img");im.src=r.photo_data;
   im.alt=r.title||"";im.className="photo";card.appendChild(im);}
  card.appendChild(el("div","story",
   (r.story||"").replace(/^\s*(?:Source|Sources)\s*:.*$/gim,"").trim()));
  if(r.source_url&&/^https:\/\//i.test(r.source_url)){
   var sp=el("p","ald-source");sp.appendChild(el("strong",null,"Source: "));
   var a=el("a",null,r.source_url);a.href=r.source_url;
   a.rel="noopener noreferrer nofollow";sp.appendChild(a);card.appendChild(sp);}
  var sens=isSensitive(r);
  if(sens){var warn=el("p","ald-source","⚠️ Sensitive news — please read once before approving.");
   warn.style.cssText="font-weight:800;color:#b45309";card.appendChild(warn);}
  var act=el("div","review-actions");
  act.style.cssText="display:flex;gap:10px;flex-wrap:wrap";
  var ap=el("button","approve",sens?"⚠️ Approve & Publish":"✓ Approve — 1 tap");ap.type="button";
  var rj=el("button","reject","✕ Reject");rj.type="button";
  ap.style.cssText="flex:1 1 180px;min-height:54px;font-size:17px;font-weight:900";
  rj.style.cssText="flex:1 1 120px;min-height:54px;font-size:16px;font-weight:800";
  function decide(approve){
   /* 9.9.73 easy approve: non-sensitive approve = one tap, no modal.
      Sensitive approve and Reject keep the confirm (safety guard). */
   var confirm=(!approve||sens)&&window.aldConfirm
    ?window.aldConfirm(approve,r.title):Promise.resolve(true);
   confirm.then(function(yes){if(!yes)return;
    ap.disabled=rj.disabled=true;
    ap.textContent=approve?"Publishing…":ap.textContent;
    rj.textContent=approve?rj.textContent:"Rejecting…";
    rpc("ald_admin_hold_decide",{p_id:r.id,p_approve:approve,
     p_note:approve?null:(window.__aldRejectNote||"Rejected by admin from Hold (human check).")})
    .then(function(){
     card.remove();
     var c2=document.getElementById("count-hold");
     if(c2)c2.textContent=Math.max(0,(parseInt(c2.textContent,10)||1)-1);
     if(!list.querySelector(".review-card"))
      list.appendChild(el("p","admin-empty","🎉 No news on Hold. All clear!"));
    })
    .catch(function(e){
     if(window.aldAlert)window.aldAlert(e.message);
     ap.disabled=rj.disabled=false;
     ap.textContent=sens?"⚠️ Approve & Publish":"✓ Approve — 1 tap";
     rj.textContent="✕ Reject";});
   });}
  ap.addEventListener("click",function(){decide(true);});
  rj.addEventListener("click",function(){decide(false);});
  act.appendChild(ap);act.appendChild(rj);card.appendChild(act);
  list.appendChild(card);
 });
}
var loading=false,loadedAt=0;
function load(force){
 if(!pw())return;
 if(loading)return;
 if(!force&&Date.now()-loadedAt<15000)return;
 loading=true;
 rpc("ald_admin_hold",{}).then(function(rows){
  loadedAt=Date.now();render(rows);
 }).catch(function(e){
  var list=document.getElementById("hold-list");
  if(list&&isHold())list.textContent=
   /PGRST202|ald_admin_hold|schema cache|not found/i.test(e.message||"")
   ?"⏳ Hold backend is being activated (SQL setup pending)."
   :"Could not load Hold news. ("+e.message+") Tap Refresh again.";
 }).then(function(){loading=false;});
}
function init(){
 var btn=document.getElementById("tab-hold");
 if(btn)btn.addEventListener("click",function(){
  if(isHold())apply();else location.hash="/hold";});
 window.addEventListener("hashchange",function(){setTimeout(apply,40);});
 var panel=document.getElementById("admin-panel");
 if(panel)new MutationObserver(function(){
  if(panel.style.display!=="none"){load();setTimeout(apply,40);}
 }).observe(panel,{attributes:true,attributeFilter:["style"]});
 setInterval(function(){load();},30000);
 load();apply();setTimeout(apply,800);
}
if(document.readyState==="loading")
 document.addEventListener("DOMContentLoaded",init);else init();
})();
