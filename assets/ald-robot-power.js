/* Version 46.2 preview: Admin one-click ALD Robot stop/start.
   Separate file: other Admin/robot/translate work must not touch this.
   One click only - no confirm box. Stop takes effect within a minute;
   the robot checks this switch every minute before finder + review. */
(function(){
"use strict";
var KEY="sb_publishable_ELrqGhWsF-I3SDJLHIw-CQ_RxtVfUAo";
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
var enabled=null,busy=false,btn=null,note=null,statusEl=null;
function paint(){
 if(!btn)return;
 if(enabled===null){
  statusEl.textContent="● Robot power: checking…";
  btn.textContent="⏳ Please wait";btn.disabled=true;return;
 }
 statusEl.textContent=enabled?"● Robot ON — finding + reviewing every minute"
                             :"● Robot OFF — stopped by Admin";
 statusEl.style.color=enabled?"#16a34a":"#dc2626";
 btn.textContent=enabled?"⏹ Stop Robot":"▶ Start Robot";
 btn.style.background=enabled?"linear-gradient(135deg,#dc2626,#991b1b)"
                              :"linear-gradient(135deg,#16a34a,#0066ff)";
 btn.disabled=busy;
}
function load(){
 rpc("ald_robot_power_status",{}).then(function(d){
  enabled=!(d&&d.enabled===false);paint();
 }).catch(function(){
  enabled=null;paint();
  if(note)note.textContent="Power switch backend is being activated. Preview only until live approval.";
 });
}
function toggle(){
 if(busy||enabled===null)return;
 busy=true;paint();
 rpc("ald_robot_power_set",{p_enabled:!enabled}).then(function(d){
  enabled=!(d&&d.enabled===false);busy=false;paint();
  if(note)note.textContent=enabled
   ?"✅ Robot started. It will act within a minute."
   :"⏹ Robot stopped. Finder + review stop within a minute. News stays safe in Waiting/Hold.";
 }).catch(function(e){
  busy=false;paint();
  if(note)note.textContent="Could not save: "+e.message;
 });
}
function init(){
 var sec=document.getElementById("admin-robot");
 if(!sec||document.getElementById("ald-robot-power"))return;
 var card=document.createElement("div");
 card.id="ald-robot-power";
 card.style.cssText="border:2px solid #fecaca;border-radius:18px;padding:16px;background:#fff;margin:14px 0;display:grid;gap:10px";
 var title=document.createElement("b");
 title.textContent="⏹▶ Robot Stop / Start — one click";
 title.style.cssText="font-size:18px;color:#14213d";
 statusEl=document.createElement("div");
 statusEl.setAttribute("aria-live","polite");
 statusEl.style.cssText="font-weight:900;font-size:16px;color:#64748b";
 btn=document.createElement("button");
 btn.type="button";btn.id="ald-robot-power-btn";
 btn.style.cssText="min-height:56px;border:0;border-radius:999px;padding:16px 26px;color:#fff;font-weight:900;font-size:19px;cursor:pointer;box-shadow:0 10px 26px rgba(20,33,61,.28)";
 btn.addEventListener("click",toggle);
 note=document.createElement("p");
 note.setAttribute("aria-live","polite");
 note.style.cssText="margin:0;color:#64748b;font-size:13.5px;line-height:1.55";
 note.textContent="One click stops or starts ALD Robot (finder + review). Takes effect within a minute. Waiting/Hold news stays safe.";
 card.appendChild(title);card.appendChild(statusEl);
 card.appendChild(btn);card.appendChild(note);
 var grid=sec.querySelector("div");
 if(grid)sec.insertBefore(card,grid);else sec.appendChild(card);
 paint();load();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
else init();
})();
