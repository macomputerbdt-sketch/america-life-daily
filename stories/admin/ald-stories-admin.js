/* Stories admin folder only. Stories visitor data is separate from News:
   its own RPC/table (ald_stories_visitors), never the News counter. */
(function(){"use strict";
var tab=document.getElementById("tab-stories"),sec=document.getElementById("admin-stories"),panel=document.getElementById("admin-panel");
if(!tab||!sec)return;
var pw="",timer=null,busy=false;
function cap(){var i=document.getElementById("a-pw");if(i&&i.value){pw=i.value;return;}
 try{pw=sessionStorage.getItem("ald-admin-session-pw")||pw;}catch(e){}}
var lb=document.getElementById("login-btn");if(lb)lb.addEventListener("click",cap,true);
var lf=document.getElementById("admin-login");if(lf)lf.addEventListener("submit",cap,true);
function set(id,v){var e=document.getElementById(id);if(e)e.textContent=(v==null?"—":v);}
function flag(cc){if(!/^[A-Z]{2}$/.test(cc||""))return "🌍";return String.fromCodePoint(127397+cc.charCodeAt(0),127397+cc.charCodeAt(1));}
function cname(cc){if(!/^[A-Z]{2}$/.test(cc||""))return "Unknown";try{return new Intl.DisplayNames(["en"],{type:"region"}).of(cc)||cc;}catch(e){return cc;}}
function countries(list){var e=document.getElementById("stories-countries");if(!e)return;e.textContent="";
 if(!list||!list.length){var p=document.createElement("p");p.className="visitor-note";p.textContent="No Stories visitors counted yet.";e.appendChild(p);return;}
 var tiles=document.createElement("div");tiles.className="visitor-tiles";
 list.forEach(function(x){var t=document.createElement("div");t.className="visitor-tile total";var n=document.createElement("span");n.className="vnum";n.textContent=x.count;var l=document.createElement("span");l.className="vlabel";l.textContent=flag(x.country)+" "+cname(x.country);t.appendChild(n);t.appendChild(l);tiles.appendChild(t);});
 e.appendChild(tiles);}
/* Version 9.51: real item count = built-in stories in data.js
   (slug entries) + approved reader stories, minus owner-hidden. */
function items(){
 var CFG=window.ALD_STORIES_SUPABASE||{};
 function rpc(name){if(!CFG.url||!CFG.publishableKey)return Promise.resolve(null);
  return fetch(CFG.url+"/rest/v1/rpc/"+name,{method:"POST",
   headers:{"apikey":CFG.publishableKey,"Authorization":"Bearer "+CFG.publishableKey,"Content-Type":"application/json"},
   body:"{}"}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});}
 fetch("/stories/data.js?v=9.51",{cache:"no-store"}).then(function(r){return r.text();}).then(function(t){
  var slugs={},m,re=/(?:^|[{,]\s*)"?slug"?\s*:\s*"([^"]+)"/g;
  while((m=re.exec(t)))slugs[m[1]]=1;
  var base=Object.keys(slugs).length;
  return Promise.all([rpc("ald_stories_approved"),rpc("ald_stories_hidden")]).then(function(x){
   var approved=Array.isArray(x[0])?x[0]:[],hidden=Array.isArray(x[1])?x[1]:[],seen={},extra=0,hid=0;
   approved.forEach(function(r){var s="reader-"+r.id;if(!slugs[s]&&!seen[s]){seen[s]=1;extra++;}});
   hidden.forEach(function(s){if(slugs[s]||seen[s])hid++;});
   set("stories-items",Math.max(0,base+extra-hid)||"—");});
 }).catch(function(){set("stories-items","—");});}
function msgBox(){if(document.getElementById("stories-messages-box"))return;
 var h=sec.querySelector("h3");var d=document.createElement("div");d.id="stories-messages-box";
 d.style.cssText="margin:14px 0";
 var a=document.createElement("a");a.href="/stories/review.html#messages";
 a.style.cssText="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;box-sizing:border-box;padding:16px;border-radius:16px;background:linear-gradient(135deg,#0f766e,#0066ff);color:#fff;font-size:19px;font-weight:900;text-decoration:none";
 a.innerHTML="💬 Messages <span id=\"stories-messages-count\" style=\"background:rgba(255,255,255,.25);border-radius:999px;padding:2px 12px;font-size:15px\">…</span>";
 d.appendChild(a);
 var n=document.createElement("p");n.className="visitor-note";
 n.textContent="Contact messages — tap to open Stories Admin Messages (owner login, then reply).";
 d.appendChild(n);
 var t=document.createElement("h3");t.textContent="🗂️ Stories Admin";d.appendChild(t);
 var g=document.createElement("div");
 g.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0";
 [["⏳ Pending","pending"],["✋ Hold","hold"],["✅ Approved","approved"],["✕ Rejected","rejected"],
  ["📖 All Stories","allstories"],["🤖 Stories Staff","robot"],["📣 Share Log","sharelog"],
  ["👁 Visitors","visitors"],["👥 Review Admins","admins"],["🕘 Versions","versions"]].forEach(function(x){
  var b=document.createElement("a");b.href="/stories/review.html#"+x[1];b.textContent=x[0];
  b.style.cssText="display:block;text-align:center;padding:14px 8px;border-radius:14px;background:linear-gradient(135deg,#1e3a5f,#0066ff);color:#fff;font-weight:900;text-decoration:none";
  g.appendChild(b);});
 d.appendChild(g);
 var n2=document.createElement("p");n2.className="visitor-note";
 n2.textContent="This is your Stories Admin home. Tap a folder — owner login opens it (approve/reject/delete/reply). Stories data only, separate from News.";
 d.appendChild(n2);
 if(h)h.parentNode.insertBefore(d,h);else sec.appendChild(d);}
function msgCount(CFG){if(!pw)return;
 fetch(CFG.url+"/rest/v1/rpc/ald_stories_contact_list",{method:"POST",headers:{"apikey":CFG.publishableKey,"Authorization":"Bearer "+CFG.publishableKey,"Content-Type":"application/json"},body:JSON.stringify({p_password:pw})})
 .then(function(r){return r.ok?r.json():null;})
 .then(function(j){var e=document.getElementById("stories-messages-count");if(e)e.textContent=(j&&j.ok&&j.messages)?j.messages.length:"—";})
 .catch(function(){var e=document.getElementById("stories-messages-count");if(e)e.textContent="—";});}
function refresh(){cap();msgBox();items();var CFG=window.ALD_STORIES_SUPABASE||{};
 if(!CFG.url||!CFG.publishableKey){["stories-today","stories-yesterday","stories-month","stories-total"].forEach(function(id){set(id,"—");});
  set("count-stories","Today —");countries(null);
  var n0=document.getElementById("stories-visitor-note");
  if(n0)n0.textContent="Stories visitor counting is being activated in its own separate database — counts will appear here. News visitors are never mixed into this count.";
  return;}
 if(!pw){["stories-today","stories-yesterday","stories-month","stories-total"].forEach(function(id){set(id,"—");});
  set("count-stories","Today —");countries(null);
  var np=document.getElementById("stories-visitor-note");
  if(np)np.textContent="Counts need the admin login in this tab — please log in again, then tap Stories. News visitors are never mixed into this count.";
  return;}
 msgCount(CFG);
 if(busy)return;busy=true;
 var ctl=("AbortController" in window)?new AbortController():null;
 var to=ctl?setTimeout(function(){ctl.abort();},12000):null;
 fetch(CFG.url+"/rest/v1/rpc/ald_admin_stories_counts",{method:"POST",headers:{"apikey":CFG.publishableKey,"Authorization":"Bearer "+CFG.publishableKey,"Content-Type":"application/json"},body:JSON.stringify({pass:pw}),signal:ctl?ctl.signal:undefined})
 .then(function(r){if(!r.ok)throw 0;return r.json();})
 .then(function(j){if(!j||!("countries_total" in j)){["stories-today","stories-yesterday","stories-month","stories-total"].forEach(function(id){set(id,"—");});
   set("count-stories","Today —");countries(null);
   var nw=document.getElementById("stories-visitor-note");
   if(nw)nw.textContent="Stories counts need the Stories owner password — this login password did not match Stories. News visitors are never mixed into this count.";
   return;}
  set("stories-today",j.today);set("stories-yesterday",j.yesterday);set("stories-month",j.month);set("stories-total",j.total);
   set("count-stories","Today "+(j.today==null?"0":j.today));countries(j.countries_total);})
 .catch(function(){["stories-today","stories-yesterday","stories-month","stories-total"].forEach(function(id){set(id,"—");});
   set("count-stories","Today —");countries(null);
   var note=document.getElementById("stories-visitor-note");
   if(note)note.textContent="Stories counts could not load just now — tap Refresh Stories data to try again. News visitors are never mixed into this count.";})
 .then(function(){if(to)clearTimeout(to);busy=false;});}
tab.addEventListener("click",function(){
 document.querySelectorAll(".admin-section").forEach(function(x){x.style.display="none";});
 document.querySelectorAll(".admin-tab").forEach(function(x){x.setAttribute("aria-selected","false");});
 sec.style.display="";tab.setAttribute("aria-selected","true");
 sec.scrollIntoView({behavior:"smooth",block:"start"});refresh();
 if(timer)clearInterval(timer);timer=setInterval(function(){if(sec.style.display!=="none"&&!document.hidden)refresh();},15000);});
document.querySelectorAll(".admin-tab").forEach(function(x){if(x!==tab)x.addEventListener("click",function(){sec.style.display="none";tab.setAttribute("aria-selected","false");});});
var rb=document.getElementById("stories-refresh");if(rb)rb.addEventListener("click",refresh);
})();
