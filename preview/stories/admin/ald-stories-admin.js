/* Stories admin folder only. Stories visitor data is separate from News:
   its own RPC/table (ald_stories_visitors), never the News counter. */
(function(){"use strict";
var tab=document.getElementById("tab-stories"),sec=document.getElementById("admin-stories"),panel=document.getElementById("admin-panel");
if(!tab||!sec)return;
var pw="",timer=null,busy=false;
function cap(){var i=document.getElementById("a-pw");if(i&&i.value)pw=i.value;}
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
function items(){fetch("/preview/stories/stories.js?v=59").then(function(r){return r.text();}).then(function(t){
 var n=(t.match(/\{t:"(?:story|history)"/g)||[]).length;set("stories-items",n||"—");}).catch(function(){set("stories-items","—");});}
function refresh(){cap();items();var CFG=window.ALD_STORIES_SUPABASE||{};
 if(!CFG.url||!CFG.publishableKey){["stories-today","stories-yesterday","stories-month","stories-total"].forEach(function(id){set(id,"—");});
  set("count-stories","Today —");countries(null);
  var n0=document.getElementById("stories-visitor-note");
  if(n0)n0.textContent="Stories visitor counting is being activated in its own separate database — counts will appear here. News visitors are never mixed into this count.";
  return;}
 if(busy||!pw)return;busy=true;
 fetch(CFG.url+"/rest/v1/rpc/ald_admin_stories_counts",{method:"POST",headers:{"apikey":CFG.publishableKey,"Authorization":"Bearer "+CFG.publishableKey,"Content-Type":"application/json"},body:JSON.stringify({p_password:pw})})
 .then(function(r){if(!r.ok)throw 0;return r.json();})
 .then(function(j){set("stories-today",j.today);set("stories-yesterday",j.yesterday);set("stories-month",j.month);set("stories-total",j.total);
   set("count-stories","Today "+(j.today==null?"0":j.today));countries(j.countries_total);})
 .catch(function(){["stories-today","stories-yesterday","stories-month","stories-total"].forEach(function(id){set(id,"—");});
   set("count-stories","Today —");countries(null);
   var note=document.getElementById("stories-visitor-note");
   if(note)note.textContent="Stories visitor counting is being activated — counts will appear here. News visitors are never mixed into this count.";})
 .then(function(){busy=false;});}
tab.addEventListener("click",function(){
 document.querySelectorAll(".admin-section").forEach(function(x){x.style.display="none";});
 document.querySelectorAll(".admin-tab").forEach(function(x){x.setAttribute("aria-selected","false");});
 sec.style.display="";tab.setAttribute("aria-selected","true");
 sec.scrollIntoView({behavior:"smooth",block:"start"});refresh();
 if(timer)clearInterval(timer);timer=setInterval(function(){if(sec.style.display!=="none"&&!document.hidden)refresh();},15000);});
document.querySelectorAll(".admin-tab").forEach(function(x){if(x!==tab)x.addEventListener("click",function(){sec.style.display="none";tab.setAttribute("aria-selected","false");});});
var rb=document.getElementById("stories-refresh");if(rb)rb.addEventListener("click",refresh);
})();
